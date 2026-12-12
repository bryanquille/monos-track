import { describe, expect, it } from 'vitest'
import { passwordSchema } from './passwordSchema'

describe('passwordSchema', () => {
  it('acepta una contraseña que cumple todas las reglas', () => {
    expect(passwordSchema.safeParse('Password1!').success).toBe(true)
  })

  it('rechaza contraseñas de menos de 8 caracteres', () => {
    const result = passwordSchema.safeParse('P1!a')

    expect(result.success).toBe(false)
  })

  it('rechaza contraseñas sin mayúscula', () => {
    expect(passwordSchema.safeParse('password1!').success).toBe(false)
  })

  it('rechaza contraseñas sin número', () => {
    expect(passwordSchema.safeParse('Password!').success).toBe(false)
  })

  it('rechaza contraseñas sin carácter especial', () => {
    expect(passwordSchema.safeParse('Password1').success).toBe(false)
  })
})
