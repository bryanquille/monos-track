import { beforeEach, describe, expect, it, vi } from 'vitest'

const authMock = vi.hoisted(() => ({
  getUser: vi.fn(),
  signInWithPassword: vi.fn(),
  updateUser: vi.fn(),
  signOut: vi.fn(),
}))

vi.mock('../../../shared/lib/supabase', () => ({
  supabase: {
    auth: authMock,
  },
}))

import { CurrentPasswordError, changePassword } from './settings.api'

describe('changePassword', () => {
  beforeEach(() => {
    authMock.getUser.mockResolvedValue({
      data: { user: { email: 'user@example.com' } },
      error: null,
    })
    authMock.signInWithPassword.mockResolvedValue({ error: null })
    authMock.updateUser.mockResolvedValue({ error: null })
    authMock.signOut.mockResolvedValue({ error: null })
  })

  it('devuelve otherSessionsClosed cuando todo sale bien', async () => {
    const result = await changePassword({
      currentPassword: 'Password1!',
      newPassword: 'NewPassword2!',
    })

    expect(result).toEqual({ otherSessionsClosed: true })
    expect(authMock.signOut).toHaveBeenCalledWith({ scope: 'others' })
  })

  it('lanza CurrentPasswordError si la contraseña actual es incorrecta', async () => {
    authMock.signInWithPassword.mockResolvedValue({
      error: { status: 400, message: 'Invalid login credentials' },
    })

    await expect(
      changePassword({
        currentPassword: 'incorrecta',
        newPassword: 'NewPassword2!',
      }),
    ).rejects.toBeInstanceOf(CurrentPasswordError)
  })

  it('lanza un error si falla la actualización de la contraseña', async () => {
    authMock.updateUser.mockResolvedValue({ error: { message: 'update failed' } })

    await expect(
      changePassword({
        currentPassword: 'Password1!',
        newPassword: 'NewPassword2!',
      }),
    ).rejects.toThrow('No se pudo actualizar la contraseña.')
  })

  it('no falla si la contraseña cambia pero no se cierran las otras sesiones', async () => {
    authMock.signOut.mockResolvedValue({ error: { message: 'sign out failed' } })

    const result = await changePassword({
      currentPassword: 'Password1!',
      newPassword: 'NewPassword2!',
    })

    expect(result).toEqual({ otherSessionsClosed: false })
  })
})
