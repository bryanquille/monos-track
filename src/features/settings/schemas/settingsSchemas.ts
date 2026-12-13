import { z } from 'zod'
import { passwordSchema } from '../../../shared/schemas/passwordSchema'
import type { CategoryKind } from '../types/settingsTypes'

const nameField = z
  .string()
  .trim()
  .min(1, { message: 'Este campo es obligatorio' })
  .max(50, { message: 'No puede exceder los 50 caracteres' })

export const profileSchema = z.object({
  first_name: nameField,
  last_name: nameField,
})

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, { message: 'Debes ingresar tu contraseña actual' }),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, { message: 'Debes confirmar la nueva contraseña' }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'La nueva contraseña debe ser distinta a la actual',
    path: ['newPassword'],
  })

export const createCustomCategorySchema = (kind: CategoryKind) => {
  const emojiField = z.string().trim().max(32, { message: 'El emoji es demasiado largo' })

  return z.object({
    label: z
      .string()
      .trim()
      .min(2, { message: 'El nombre debe tener al menos 2 caracteres' })
      .max(40, { message: 'El nombre no puede exceder los 40 caracteres' }),
    emoji:
      kind === 'expense'
        ? emojiField.min(1, { message: 'Elige un emoji para la categoría' })
        : emojiField,
  })
}

export const createDeleteAccountSchema = (phrase: string) =>
  z.object({
    confirmation: z
      .string()
      .trim()
      .refine((value) => value === phrase, {
        message: 'La frase no coincide exactamente',
      }),
  })

export type ProfileSchemaData = z.infer<typeof profileSchema>
export type PasswordChangeSchemaData = z.infer<typeof passwordChangeSchema>
export interface CustomCategoryFormData {
  label: string
  emoji: string
}
export type DeleteAccountSchemaData = z.infer<ReturnType<typeof createDeleteAccountSchema>>
