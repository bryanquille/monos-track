import { describe, expect, it } from 'vitest'
import { LoginSchema } from './loginSchema'
import { RegisterSchema } from './registerSchema'

const validRegister = {
  firstName: 'Ana',
  lastName: 'Gómez',
  email: 'ana@email.com',
  password: 'Segura123!',
  confirmPassword: 'Segura123!',
  termsAndConditions: true,
}

const firstRegisterIssue = (overrides: Partial<typeof validRegister>) => {
  const result = RegisterSchema.safeParse({ ...validRegister, ...overrides })

  return result.success ? null : result.error.issues[0]
}

describe('LoginSchema', () => {
  it('acepta un correo y una contraseña válidos', () => {
    expect(LoginSchema.safeParse({ email: 'ana@email.com', password: 'x' }).success).toBe(true)
  })

  it('exige correo y contraseña', () => {
    const result = LoginSchema.safeParse({ email: '', password: '' })
    const messages = result.error?.issues.map((issue) => issue.message) ?? []

    expect(messages).toContain('El correo electrónico es requerido')
    expect(messages).toContain('La contraseña es requerida')
  })

  it('rechaza un correo con formato inválido', () => {
    const result = LoginSchema.safeParse({ email: 'ana-email.com', password: 'x' })

    expect(result.error?.issues[0].message).toBe('Correo electrónico inválido')
  })

  it('limita la contraseña a 100 caracteres', () => {
    const result = LoginSchema.safeParse({ email: 'ana@email.com', password: 'a'.repeat(101) })

    expect(result.error?.issues[0].message).toBe(
      'La contraseña no puede tener más de 100 caracteres',
    )
  })
})

describe('RegisterSchema', () => {
  it('acepta un registro completo', () => {
    expect(RegisterSchema.safeParse(validRegister).success).toBe(true)
  })

  it('exige nombre y apellido', () => {
    expect(firstRegisterIssue({ firstName: '' })?.message).toBe('El nombre es obligatorio')
    expect(firstRegisterIssue({ lastName: '' })?.message).toBe('El apellido es obligatorio')
  })

  it('limita nombre y apellido a 50 caracteres', () => {
    expect(firstRegisterIssue({ firstName: 'a'.repeat(51) })?.message).toBe(
      'El nombre no puede exceder los 50 caracteres',
    )
    expect(firstRegisterIssue({ lastName: 'a'.repeat(51) })?.message).toBe(
      'El apellido no puede exceder los 50 caracteres',
    )
  })

  it('exige correo y formato válido', () => {
    expect(firstRegisterIssue({ email: '' })?.message).toBe('El correo es obligatorio')
    expect(firstRegisterIssue({ email: 'ana-email.com' })?.message).toBe(
      'Formato de correo inválido',
    )
  })

  it('exige una contraseña fuerte', () => {
    expect(firstRegisterIssue({ password: 'corta' })?.message).toBe(
      'La contraseña debe tener al menos 8 caracteres',
    )
    expect(firstRegisterIssue({ password: 'sinmayusculas1!' })?.message).toBe(
      'La contraseña debe incluir al menos una mayúscula, un número y un carácter especial',
    )
  })

  it('exige confirmar la contraseña y que coincida', () => {
    expect(firstRegisterIssue({ confirmPassword: '' })?.message).toBe(
      'Debes confirmar tu contraseña',
    )
    expect(firstRegisterIssue({ confirmPassword: 'Otra123!!' })?.message).toBe(
      'Las contraseñas no coinciden',
    )
  })

  it('exige aceptar los términos', () => {
    const issue = firstRegisterIssue({ termsAndConditions: false as never })

    expect(issue?.message).toBe('Debes aceptar los térmimos y condiciones.')
    expect(issue?.path).toEqual(['termsAndConditions'])
  })
})
