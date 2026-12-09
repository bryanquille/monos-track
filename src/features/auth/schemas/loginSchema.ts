import { z } from "zod";

export const LoginSchema = z.object({
  email: z
    .string()
    .min(1, 'El correo electrónico es requerido')
    .email('Correo electrónico inválido'),
  password: z
    .string()
    .min(1, 'La contraseña es requerida')
    .max(100, 'La contraseña no puede tener más de 100 caracteres'),
})

export type LoginData = z.infer<typeof LoginSchema>