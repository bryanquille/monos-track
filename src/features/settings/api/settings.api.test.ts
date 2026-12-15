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

const fromMock = vi.hoisted(() => vi.fn())

vi.mock('../../../shared/lib/supabase', () => ({
  supabase: {
    auth: authMock,
    functions: functionsMock,
    from: fromMock,
  },
}))

import {
  CurrentPasswordError,
  archiveCustomCategory,
  changePassword,
  createCustomCategory,
  deleteAccount,
  listCustomCategories,
  updateCustomCategory,
  updatePreferences,
  updateProfile,
} from './settings.api'
import { createSupabaseQueryMock } from '../../../test/mocks/supabase'
import { makeCategory } from '../../../test/factories/movements'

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

describe('changePassword: verificación previa', () => {
  beforeEach(() => {
    authMock.getUser.mockReset()
    authMock.signInWithPassword.mockReset()
    authMock.updateUser.mockReset()
    authMock.signOut.mockReset()
  })

  it('rechaza si no se puede leer la sesión', async () => {
    authMock.getUser.mockResolvedValue({ data: { user: null }, error: { message: 'sin sesión' } })

    await expect(
      changePassword({ currentPassword: 'Password1!', newPassword: 'NewPassword2!' }),
    ).rejects.toThrow('No se pudo verificar tu sesión.')
    expect(authMock.signInWithPassword).not.toHaveBeenCalled()
  })

  it('rechaza si el usuario no tiene email', async () => {
    authMock.getUser.mockResolvedValue({ data: { user: { email: null } }, error: null })

    await expect(
      changePassword({ currentPassword: 'Password1!', newPassword: 'NewPassword2!' }),
    ).rejects.toThrow('No se pudo verificar tu sesión.')
  })

  it('detecta la contraseña incorrecta por el mensaje, no solo por el status', async () => {
    authMock.getUser.mockResolvedValue({
      data: { user: { email: 'user@example.com' } },
      error: null,
    })
    authMock.signInWithPassword.mockResolvedValue({
      error: { status: 500, message: 'Invalid login credentials' },
    })

    await expect(
      changePassword({ currentPassword: 'incorrecta', newPassword: 'NewPassword2!' }),
    ).rejects.toBeInstanceOf(CurrentPasswordError)
  })

  it('distingue un fallo de red al reautenticar', async () => {
    authMock.getUser.mockResolvedValue({
      data: { user: { email: 'user@example.com' } },
      error: null,
    })
    authMock.signInWithPassword.mockRejectedValue(new Error('network down'))

    await expect(
      changePassword({ currentPassword: 'Password1!', newPassword: 'NewPassword2!' }),
    ).rejects.toThrow('network down')
  })
})

describe('updateProfile', () => {
  beforeEach(() => {
    authMock.updateUser.mockReset()
  })

  it('devuelve el usuario actualizado', async () => {
    const user = { id: 'user-1' }
    authMock.updateUser.mockResolvedValue({ data: { user }, error: null })

    await expect(updateProfile({ first_name: 'Ana', last_name: 'Gómez' })).resolves.toBe(user)
    expect(authMock.updateUser).toHaveBeenCalledWith({
      data: { first_name: 'Ana', last_name: 'Gómez' },
    })
  })

  it('falla si Supabase devuelve error o no devuelve usuario', async () => {
    authMock.updateUser.mockResolvedValue({ data: { user: null }, error: { message: 'boom' } })

    await expect(updateProfile({ first_name: 'Ana', last_name: 'Gómez' })).rejects.toThrow(
      'No se pudo actualizar el perfil.',
    )

    authMock.updateUser.mockResolvedValue({ data: { user: null }, error: null })

    await expect(updateProfile({ first_name: 'Ana', last_name: 'Gómez' })).rejects.toThrow(
      'No se pudo actualizar el perfil.',
    )
  })
})

describe('updatePreferences', () => {
  beforeEach(() => {
    authMock.getUser.mockReset()
    authMock.updateUser.mockReset()
  })

  it('mezcla las preferencias actuales con las nuevas', async () => {
    const user = { id: 'user-1' }
    authMock.getUser.mockResolvedValue({
      data: { user: { user_metadata: { preferences: { auto_balance_carry_over: false } } } },
      error: null,
    })
    authMock.updateUser.mockResolvedValue({ data: { user }, error: null })

    await expect(updatePreferences({ auto_balance_carry_over: true })).resolves.toBe(user)
    expect(authMock.updateUser).toHaveBeenCalledWith({
      data: { preferences: { auto_balance_carry_over: true } },
    })
  })

  it('parte de preferencias vacías si el usuario no tenía', async () => {
    authMock.getUser.mockResolvedValue({ data: { user: { user_metadata: {} } }, error: null })
    authMock.updateUser.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null })

    await updatePreferences({ auto_balance_carry_over: true })

    expect(authMock.updateUser).toHaveBeenCalledWith({
      data: { preferences: { auto_balance_carry_over: true } },
    })
  })

  it('falla si no puede leer el perfil', async () => {
    authMock.getUser.mockResolvedValue({ data: { user: null }, error: { message: 'boom' } })

    await expect(updatePreferences({ auto_balance_carry_over: true })).rejects.toThrow(
      'No se pudo leer tu perfil.',
    )
  })

  it('falla si no puede guardar', async () => {
    authMock.getUser.mockResolvedValue({ data: { user: { user_metadata: {} } }, error: null })
    authMock.updateUser.mockResolvedValue({ data: { user: null }, error: { message: 'boom' } })

    await expect(updatePreferences({ auto_balance_carry_over: true })).rejects.toThrow(
      'No se pudieron guardar tus preferencias.',
    )
  })
})

describe('categorías custom', () => {
  let query: ReturnType<typeof createSupabaseQueryMock>

  beforeEach(() => {
    query = createSupabaseQueryMock()
    fromMock.mockReset()
    fromMock.mockReturnValue(query)
  })

  it('lista las categorías del usuario ordenadas por fecha', async () => {
    query.order.mockResolvedValue({ data: [makeCategory()], error: null })

    await expect(listCustomCategories('user-1')).resolves.toEqual([makeCategory()])
    expect(fromMock).toHaveBeenCalledWith('user_categories')
    expect(query.eq).toHaveBeenCalledWith('user_id', 'user-1')
    expect(query.order).toHaveBeenCalledWith('created_at', { ascending: true })
  })

  it('devuelve un array vacío si no hay datos', async () => {
    query.order.mockResolvedValue({ data: null, error: null })

    await expect(listCustomCategories('user-1')).resolves.toEqual([])
  })

  it('falla si no puede listar', async () => {
    query.order.mockResolvedValue({ data: null, error: { message: 'boom' } })

    await expect(listCustomCategories('user-1')).rejects.toThrow(
      'No se pudieron cargar tus categorías.',
    )
  })

  it('crea la categoría normalizando el emoji de gasto', async () => {
    query.single.mockResolvedValue({ data: makeCategory(), error: null })

    await createCustomCategory({
      kind: 'expense',
      value: 'streaming',
      label: 'Streaming',
      emoji: '🎬\uFE0F',
    })

    expect(query.insert).toHaveBeenCalledWith({
      kind: 'expense',
      value: 'streaming',
      label: 'Streaming',
      emoji: '🎬',
    })
  })

  it('no guarda emoji en las categorías de ingreso', async () => {
    query.single.mockResolvedValue({ data: makeCategory({ kind: 'income' }), error: null })

    await createCustomCategory({
      kind: 'income',
      value: 'freelance',
      label: 'Freelance',
      emoji: '💼',
    })

    expect(query.insert).toHaveBeenCalledWith(expect.objectContaining({ emoji: null }))
  })

  it('traduce el duplicado de nombre', async () => {
    query.single.mockResolvedValue({
      data: null,
      error: { code: '23505', message: 'duplicate key value violates unique constraint' },
    })

    await expect(
      createCustomCategory({ kind: 'expense', value: 'food', label: 'Comida' }),
    ).rejects.toThrow('Ya existe una categoría con ese nombre.')
  })

  it('traduce el duplicado de emoji', async () => {
    query.single.mockResolvedValue({
      data: null,
      error: { code: '23505', message: 'duplicate key value violates unique constraint "emoji"' },
    })

    await expect(
      createCustomCategory({ kind: 'expense', value: 'food', label: 'Comida' }),
    ).rejects.toThrow('Ese emoji ya está en uso por otra categoría.')
  })

  it('exige emoji en las categorías de gasto', async () => {
    query.single.mockResolvedValue({
      data: null,
      error: { code: '23514', message: 'check constraint emoji is not null' },
    })

    await expect(
      createCustomCategory({ kind: 'expense', value: 'food', label: 'Comida' }),
    ).rejects.toThrow('Las categorías de gasto necesitan un emoji.')
  })

  it('usa el mensaje genérico para otros errores al crear', async () => {
    query.single.mockResolvedValue({ data: null, error: { message: 'boom' } })

    await expect(
      createCustomCategory({ kind: 'expense', value: 'food', label: 'Comida' }),
    ).rejects.toThrow('No se pudo crear la categoría.')
  })

  it('actualiza etiqueta y emoji normalizado', async () => {
    query.single.mockResolvedValue({ data: makeCategory(), error: null })

    await updateCustomCategory({ id: 'category-1', label: 'Series', emoji: '🎬\uFE0F' })

    expect(query.update).toHaveBeenCalledWith({ label: 'Series', emoji: '🎬' })
    expect(query.eq).toHaveBeenCalledWith('id', 'category-1')
  })

  it('limpia el emoji si se envía vacío', async () => {
    query.single.mockResolvedValue({ data: makeCategory({ emoji: null }), error: null })

    await updateCustomCategory({ id: 'category-1', label: 'Series', emoji: null })

    expect(query.update).toHaveBeenCalledWith({ label: 'Series', emoji: null })
  })

  it('propaga el error al actualizar', async () => {
    query.single.mockResolvedValue({ data: null, error: { message: 'boom' } })

    await expect(
      updateCustomCategory({ id: 'category-1', label: 'Series', emoji: null }),
    ).rejects.toThrow('No se pudo actualizar la categoría.')
  })

  it('archiva con la fecha actual', async () => {
    query.single.mockResolvedValue({
      data: makeCategory({ archived_at: '2026-12-15' }),
      error: null,
    })

    await archiveCustomCategory('category-1')

    expect(query.update).toHaveBeenCalledWith({
      archived_at: expect.any(String),
    })
    expect(query.eq).toHaveBeenCalledWith('id', 'category-1')
  })

  it('propaga el error al archivar', async () => {
    query.single.mockResolvedValue({ data: null, error: { message: 'boom' } })

    await expect(archiveCustomCategory('category-1')).rejects.toThrow(
      'No se pudo archivar la categoría.',
    )
  })
})
