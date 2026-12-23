import { useWatch, type Control, type FieldValues, type Path } from 'react-hook-form'
import { cn } from '../utils/cn'
import { Check, X } from 'lucide-react'
import {
  PASSWORD_MIN_LENGTH,
  PASSWORD_NUMBER_REGEX,
  PASSWORD_REQUIREMENTS,
  PASSWORD_SPECIAL_CHAR_REGEX,
  PASSWORD_UPPERCASE_REGEX,
} from '../schemas/passwordSchema'

interface PasswordStrengthProps<T extends FieldValues> {
  control: Control<T>
  name?: Path<T>
  className?: string
}

const passwordStates = [
  { score: 1, label: 'Muy Débil 😡', color: 'bg-red-600 dark:bg-red-400' },
  { score: 2, label: 'Débil 😟', color: 'bg-orange-600 dark:bg-orange-400' },
  { score: 3, label: 'Moderada 😐', color: 'bg-amber-600 dark:bg-yellow-400' },
  { score: 4, label: 'Fuerte 💪', color: 'bg-emerald-600 dark:bg-emerald-400' },
]

const EMPTY_PASSWORD_STATE = { score: 0, label: 'Vacía', color: '' }
const PROGRESS_TRACK_COLOR = 'bg-zinc-200 dark:bg-neutral-light/15'

function PasswordStrength<T extends FieldValues>({
  control,
  name,
  className,
}: PasswordStrengthProps<T>) {
  const watchedPassword = useWatch({
    control,
    name: (name ?? 'password') as Path<T>,
  })

  const retrievedPassword = typeof watchedPassword === 'string' ? watchedPassword : ''

  const passwordChecks = PASSWORD_REQUIREMENTS.map((req) => ({
    ...req,
    met: req.test(retrievedPassword),
  }))

  const calculateStrength = (pass: string) => {
    if (!pass) return EMPTY_PASSWORD_STATE

    let score = 0
    if (pass.length >= PASSWORD_MIN_LENGTH) score++
    if (PASSWORD_UPPERCASE_REGEX.test(pass)) score++
    if (PASSWORD_NUMBER_REGEX.test(pass)) score++
    if (PASSWORD_SPECIAL_CHAR_REGEX.test(pass)) score++

    return passwordStates[score - 1] || passwordStates[0]
  }

  const { score, label, color } = calculateStrength(retrievedPassword)

  return (
    <article
      className={cn(
        'absolute bottom-full w-full rounded-xl border p-3 shadow-sm',
        'border-secondary-light/15 bg-white dark:border-neutral-light/20 dark:bg-primary-dark dark:shadow-none',
        className,
      )}
    >
      <h3 className="mb-2 text-xs font-semibold text-secondary-light dark:text-neutral-dark">
        Requisitos y seguridad de la contraseña:
      </h3>
      <ul className="flex flex-col justify-center gap-1">
        {passwordChecks.map((req, index) => (
          <li
            key={index}
            className={cn(
              'flex items-start gap-1 text-xs',
              req.met
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-gray-text dark:text-neutral-light',
            )}
          >
            {req.met ? (
              <Check size={14} className="shrink-0" aria-hidden="true" />
            ) : (
              <X size={14} className="shrink-0" aria-hidden="true" />
            )}
            <span>{req.label}</span>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex flex-col gap-1">
        <div className="flex justify-between text-xs font-medium text-secondary-light dark:text-neutral-dark">
          <span>{label}</span>
        </div>
        <div className="mt-1 flex h-2 w-full gap-1" aria-hidden="true">
          {[...Array(4)].map((_, index) => (
            <div
              key={index}
              className={cn(
                'h-full flex-1 rounded-full transition-all duration-300',
                index < score ? color : PROGRESS_TRACK_COLOR,
              )}
            />
          ))}
        </div>
      </div>
    </article>
  )
}

export default PasswordStrength
