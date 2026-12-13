import { beforeEach, describe, expect, it, vi } from 'vitest'

const authMock = vi.hoisted(() => ({
  getUser: vi.fn(),
  signInWithPassword: vi.fn(),
  updateUser: vi.fn(),
  signOut: vi.fn(),
}))

const functionsMock = vi.hoisted(() => ({
  invoke: vi.fn(),
}))

vi.mock('../../../shared/lib/supabase', () => ({
  supabase: {
    auth: authMock,
    functions: functionsMock,
  },
}))

import { CurrentPasswordError, changePassword, deleteAccount } from './settings.api'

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

describe('deleteAccount', () => {
  beforeEach(() => {
    functionsMock.invoke.mockReset()
  })

  it('devuelve storageCleanup=true cuando la función responde correctamente', async () => {
    functionsMock.invoke.mockResolvedValue({
      data: { ok: true, storageCleanup: true },
      error: null,
    })

    await expect(deleteAccount('ELIMINAR MI CUENTA user@example.com')).resolves.toEqual({
      storageCleanup: true,
    })
    expect(functionsMock.invoke).toHaveBeenCalledWith('delete-account', {
      body: { confirmation: 'ELIMINAR MI CUENTA user@example.com' },
    })
  })

  it('mantiene storageCleanup=false si la limpieza de recibos falló', async () => {
    functionsMock.invoke.mockResolvedValue({
      data: { ok: true, storageCleanup: false },
      error: null,
    })

    await expect(deleteAccount('frase')).resolves.toEqual({ storageCleanup: false })
  })

  it('traduce el 404 a un error de función no desplegada', async () => {
    functionsMock.invoke.mockResolvedValue({
      data: null,
      error: { context: new Response(null, { status: 404 }) },
    })

    await expect(deleteAccount('frase')).rejects.toThrow(
      'La eliminación de cuenta aún no está disponible. Inténtalo más tarde.',
    )
  })

  it('traduce el 400 a frase de confirmación inválida', async () => {
    functionsMock.invoke.mockResolvedValue({
      data: null,
      error: { context: new Response(null, { status: 400 }) },
    })

    await expect(deleteAccount('frase')).rejects.toThrow('La frase de confirmación no es válida.')
  })

  it('traduce el 401 a sesión expirada', async () => {
    functionsMock.invoke.mockResolvedValue({
      data: null,
      error: { context: new Response(null, { status: 401 }) },
    })

    await expect(deleteAccount('frase')).rejects.toThrow(
      'Tu sesión expiró. Inicia sesión de nuevo.',
    )
  })

  it('usa un mensaje genérico ante errores inesperados', async () => {
    functionsMock.invoke.mockResolvedValue({
      data: null,
      error: new Error('network down'),
    })

    await expect(deleteAccount('frase')).rejects.toThrow(
      'No se pudo eliminar la cuenta. Inténtalo de nuevo.',
    )
  })
})
