import { z } from 'zod'

export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_UPPERCASE_REGEX = /[A-Z]/
export const PASSWORD_NUMBER_REGEX = /\d/
export const PASSWORD_SPECIAL_CHAR_REGEX = /[!@#$%^&*()_+={}[\]:;"'<>,.?/\\|`~-]/

// Regular expression for: 1 uppercase letter, 1 number and 1 special character
export const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+={}[\]:;"'<>,.?/\\|`~-]).*$/

export const PASSWORD_REQUIREMENTS = [
  {
    label: 'Mínimo 8 caracteres',
    test: (password: string) => password.length >= PASSWORD_MIN_LENGTH,
  },
  {
    label: 'Al menos una mayúscula (A-Z)',
    test: (password: string) => PASSWORD_UPPERCASE_REGEX.test(password),
  },
  {
    label: 'Al menos un número (0-9)',
    test: (password: string) => PASSWORD_NUMBER_REGEX.test(password),
  },
  {
    label: 'Al menos un carácter especial (@$!%*?&)',
    test: (password: string) => PASSWORD_SPECIAL_CHAR_REGEX.test(password),
  },
]

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, { message: 'La contraseña debe tener al menos 8 caracteres' })
  .regex(passwordRegex, {
    message: 'La contraseña debe incluir al menos una mayúscula, un número y un carácter especial',
  })
