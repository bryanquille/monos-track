import { describe, expect, it } from 'vitest'
import { getAuthErrorMessage } from './authErrors'

const FALLBACK = 'No se pudo completar la acción.'

describe('getAuthErrorMessage', () => {
  it.each([
    ['Invalid login credentials', 'Correo o contraseña incorrectos.'],
    ['Email not confirmed', 'Confirma tu correo antes de iniciar sesión.'],
    ['User already registered', 'Ya existe una cuenta con este correo electrónico.'],
    ['Password should be at least 6 characters', 'La contraseña no cumple los requisitos mínimos.'],
    ['Signup requires a valid password', 'La contraseña no cumple los requisitos mínimos.'],
    ['Unable to validate email address: invalid format', 'El correo electrónico no es válido.'],
    [
      'Email rate limit exceeded',
      'Demasiados intentos. Espera unos minutos y vuelve a intentarlo.',
    ],
  ])('traduce "%s"', (message, expected) => {
    expect(getAuthErrorMessage(new Error(message), FALLBACK)).toBe(expected)
  })

  it('usa el fallback para un mensaje desconocido', () => {
    expect(getAuthErrorMessage(new Error('algo raro'), FALLBACK)).toBe(FALLBACK)
  })

  it('usa el fallback si el error no es un Error', () => {
    expect(getAuthErrorMessage('Invalid login credentials', FALLBACK)).toBe(FALLBACK)
    expect(getAuthErrorMessage({ message: 'Invalid login credentials' }, FALLBACK)).toBe(FALLBACK)
    expect(getAuthErrorMessage(null, FALLBACK)).toBe(FALLBACK)
  })

  it('usa el fallback si el error no tiene mensaje', () => {
    expect(getAuthErrorMessage(new Error(''), FALLBACK)).toBe(FALLBACK)
  })
})
