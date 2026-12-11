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
  { score: 1, label: 'Muy Débil 😡', color: 'bg-red-500' },
  { score: 2, label: 'Débil 😟', color: 'bg-orange-500' },
  { score: 3, label: 'Moderada 😐', color: 'bg-yellow-500' },
  { score: 4, label: 'Fuerte 💪', color: 'bg-emerald-500' },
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
    if (!pass) return { score: 0, label: 'Vacía', color: 'bg-zinc-300 dark:bg-zinc-700' }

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
        'absolute bottom-full p-3 rounded-xl shadow-xs shadow-secondary-light bg-neutral-dark',
        className,
      )}
    >
      <h3 className={cn('mb-2 text-xs font-semibold')}>Requisitos y seguridad de la contraseña:</h3>
      <ul className={cn('flex flex-col justify-center gap-1')}>
        {passwordChecks.map((req, index) => (
          <li
            key={index}
            className={cn(
              'flex items-start gap-1 text-xs',
              req.met ? 'text-green-600' : 'text-secondary-light/60 dark:text-neutral-dark/60',
            )}
          >
            {req.met ? (
              <Check size={14} className={cn('shrink-0')} />
            ) : (
              <X size={14} className={cn('shrink-0')} />
            )}
            <span>{req.label}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-1 mt-2 col-span-2">
        <div className="flex justify-between text-xs font-medium">
          <span>{label}</span>
        </div>
        {/* Contenedor de las barras */}
        <div className="flex gap-1 h-2 w-full mt-1">
          {[...Array(4)].map((_, index) => (
            <div
              key={index}
              className={`h-full flex-1 rounded-full transition-all duration-300 ${
                index < score ? color : 'bg-zinc-300 dark:bg-zinc-800'
              }`}
            />
          ))}
        </div>
      </div>
    </article>
  )
}

export default PasswordStrength
