import type { User } from '@supabase/supabase-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useChangePassword } from './useChangePassword'
import { useDeleteAccount } from './useDeleteAccount'
import { useUpdatePreferences } from './useUpdatePreferences'
import { useUpdateProfile } from './useUpdateProfile'
import { useAuthStore } from '../../auth/store/authStore'
import { renderHookWithQueryClient } from '../../../test/utils/queryClient'

const mocks = vi.hoisted(() => ({
  changePassword: vi.fn(),
  deleteAccount: vi.fn(),
  updatePreferences: vi.fn(),
  updateProfile: vi.fn(),
  signOut: vi.fn(),
  navigate: vi.fn(),
  success: vi.fn(),
  warning: vi.fn(),
}))

vi.mock('../api/settings.api', () => ({
  changePassword: mocks.changePassword,
  deleteAccount: mocks.deleteAccount,
  updatePreferences: mocks.updatePreferences,
  updateProfile: mocks.updateProfile,
}))

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mocks.navigate,
}))

vi.mock('../../../shared/lib/supabase', () => ({
  supabase: { auth: { signOut: mocks.signOut } },
}))

vi.mock('../../../shared/stores/toastStore', () => ({
  toast: { success: mocks.success, warning: mocks.warning, error: vi.fn() },
}))

const user = { id: 'user-1' } as User

describe('useChangePassword', () => {
  beforeEach(() => {
    mocks.changePassword.mockReset()
  })

  it('delega el cambio de contraseña en la API', async () => {
    mocks.changePassword.mockResolvedValue(undefined)
    const { result } = renderHookWithQueryClient(() => useChangePassword())

    await result.current.mutateAsync({
      currentPassword: 'Vieja123!',
      newPassword: 'Nueva123!',
    })

    expect(mocks.changePassword).toHaveBeenCalledWith(
      { currentPassword: 'Vieja123!', newPassword: 'Nueva123!' },
      expect.anything(),
    )
  })
})

describe('useUpdatePreferences', () => {
  beforeEach(() => {
    mocks.updatePreferences.mockReset()
    useAuthStore.setState({ user: null, isLoading: false })
  })

  it('actualiza la sesión del store con el usuario devuelto', async () => {
    mocks.updatePreferences.mockResolvedValue(user)
    const { result } = renderHookWithQueryClient(() => useUpdatePreferences())

    await result.current.mutateAsync({ auto_balance_carry_over: true })

    expect(mocks.updatePreferences).toHaveBeenCalledWith(
      { auto_balance_carry_over: true },
      expect.anything(),
    )
    expect(useAuthStore.getState().user).toBe(user)
  })
})

describe('useUpdateProfile', () => {
  beforeEach(() => {
    mocks.updateProfile.mockReset()
    useAuthStore.setState({ user: null, isLoading: false })
  })

  it('actualiza la sesión del store con el usuario devuelto', async () => {
    mocks.updateProfile.mockResolvedValue(user)
    const { result } = renderHookWithQueryClient(() => useUpdateProfile())

    await result.current.mutateAsync({ first_name: 'Ana', last_name: 'Gómez' })

    expect(mocks.updateProfile).toHaveBeenCalledWith(
      { first_name: 'Ana', last_name: 'Gómez' },
      expect.anything(),
    )
    expect(useAuthStore.getState().user).toBe(user)
  })
})

describe('useDeleteAccount', () => {
  beforeEach(() => {
    mocks.deleteAccount.mockReset()
    mocks.signOut.mockReset()
    mocks.navigate.mockReset()
    mocks.success.mockReset()
    mocks.warning.mockReset()
    useAuthStore.setState({ user, isLoading: false })
  })

  it('limpia caché y sesión, avisa del borrado y navega al inicio', async () => {
    mocks.deleteAccount.mockResolvedValue({ storageCleanup: true })
    mocks.signOut.mockResolvedValue({ error: null })
    const { result, queryClient } = renderHookWithQueryClient(() => useDeleteAccount())
    const clearSpy = vi.spyOn(queryClient, 'clear')

    await result.current.mutateAsync('ELIMINAR')

    expect(mocks.deleteAccount).toHaveBeenCalledWith('ELIMINAR', expect.anything())
    expect(clearSpy).toHaveBeenCalled()
    expect(mocks.signOut).toHaveBeenCalled()
    expect(useAuthStore.getState().user).toBeNull()
    expect(mocks.success).toHaveBeenCalledWith({
      title: 'Cuenta eliminada',
      description: 'Tus datos se borraron correctamente.',
    })
    expect(mocks.warning).not.toHaveBeenCalled()
    expect(mocks.navigate).toHaveBeenCalledWith({ to: '/' })
  })

  it('avisa si la limpieza de recibos queda pendiente', async () => {
    mocks.deleteAccount.mockResolvedValue({ storageCleanup: false })
    mocks.signOut.mockResolvedValue({ error: null })
    const { result } = renderHookWithQueryClient(() => useDeleteAccount())

    await result.current.mutateAsync('ELIMINAR')

    expect(mocks.warning).toHaveBeenCalledWith({
      title: 'Cuenta eliminada',
      description: 'Algunos recibos se limpiarán en segundo plano.',
    })
    expect(mocks.success).not.toHaveBeenCalled()
  })

  it('limpia la sesión local aunque falle signOut', async () => {
    mocks.deleteAccount.mockResolvedValue({ storageCleanup: true })
    mocks.signOut.mockRejectedValue(new Error('sin red'))
    const { result } = renderHookWithQueryClient(() => useDeleteAccount())

    await result.current.mutateAsync('ELIMINAR')

    expect(useAuthStore.getState().user).toBeNull()
    expect(mocks.navigate).toHaveBeenCalledWith({ to: '/' })
  })
})
