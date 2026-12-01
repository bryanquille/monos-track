import { Check, X } from "lucide-react"
import { useWatch, type Control, type FieldValues, type Path } from "react-hook-form"
import { cn } from "../utils/cn"
import {
  PASSWORD_MIN_LENGTH,
  PASSWORD_NUMBER_REGEX,
  PASSWORD_REQUIREMENTS,
  PASSWORD_SPECIAL_CHAR_REGEX,
  PASSWORD_UPPERCASE_REGEX,
} from "../schemas/passwordSchema"

interface PasswordStrengthProps<T extends FieldValues> {
  control: Control<T>
  name?: Path<T>
  className?: string
}

const passwordStates = [
  { score: 1, label: 'Muy débil', color: 'bg-red-500' },
  { score: 2, label: 'Débil', color: 'bg-orange-500' },
  { score: 3, label: 'Moderada', color: 'bg-yellow-500' },
  { score: 4, label: 'Fuerte', color: 'bg-emerald-500' },
]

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
    if (!pass) return { score: 0, label: 'Vacía', color: 'bg-neutral-light/60 dark:bg-white/10' }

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
        'rounded-lg border border-neutral-light/60 bg-white p-3 dark:border-white/10 dark:bg-tertiary-dark',
        className,
      )}
    >
      <h3 className="mb-2 text-xs font-semibold text-secondary-light dark:text-neutral-dark">
        Seguridad de la contraseña
      </h3>
      <ul className="flex flex-col gap-1">
        {passwordChecks.map((req) => (
          <li
            key={req.label}
            className={cn(
              'flex items-start gap-1.5 text-xs',
              req.met
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-gray-text dark:text-neutral-light/80',
            )}
          >
            {req.met ? (
              <Check size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
            ) : (
              <X size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
            )}
            <span>{req.label}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-text dark:text-neutral-light/80">Nivel</span>
          <span
            aria-live="polite"
            className="font-medium text-secondary-light dark:text-neutral-dark"
          >
            {label}
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={score}
          aria-valuemin={0}
          aria-valuemax={4}
          aria-label="Seguridad de la contraseña"
          className="flex h-1.5 w-full gap-1"
        >
          {[1, 2, 3, 4].map((index) => (
            <div
              key={index}
              className={cn(
                'h-full flex-1 rounded-full transition-colors',
                index <= score ? color : 'bg-neutral-light/60 dark:bg-white/10',
              )}
            />
          ))}
        </div>
      </div>
    </article>
  )
}

export default PasswordStrength
