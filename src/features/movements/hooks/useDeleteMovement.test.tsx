import type { User } from '@supabase/supabase-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useDeleteMovement } from './useDeleteMovement'
import { useAuthStore } from '../../auth/store/authStore'
import { financialDataKeys } from '../../../shared/lib/queryKeys'
import { renderHookWithQueryClient } from '../../../test/utils/queryClient'

const mocks = vi.hoisted(() => ({
  deleteMovementFromSupabase: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}))

vi.mock('../api/movements.api', () => ({
  deleteMovementFromSupabase: mocks.deleteMovementFromSupabase,
}))

vi.mock('../../../shared/stores/toastStore', () => ({
  toast: {
    success: mocks.success,
    error: mocks.error,
  },
}))

describe('useDeleteMovement', () => {
  beforeEach(() => {
    mocks.deleteMovementFromSupabase.mockReset()
    mocks.success.mockReset()
    mocks.error.mockReset()
    useAuthStore.setState({ user: { id: 'user-1' } as User, isLoading: false })
  })

  it('reenvía id y recibo, e invalida la caché del usuario', async () => {
    mocks.deleteMovementFromSupabase.mockResolvedValue(true)
    const { result, queryClient } = renderHookWithQueryClient(() => useDeleteMovement())
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')

    await result.current.mutateAsync({
      id: 'movement-1',
      receiptPath: 'user-1/recibo.jpg',
    })

    expect(mocks.deleteMovementFromSupabase).toHaveBeenCalledWith({
      id: 'movement-1',
      receiptPath: 'user-1/recibo.jpg',
    })
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: financialDataKeys.user('user-1'),
    })
    expect(mocks.success).toHaveBeenCalledWith(
      expect.objectContaining({ title: '¡Movimiento eliminado con éxito!' }),
    )
  })

  it('invalida toda la caché si no hay usuario', async () => {
    useAuthStore.setState({ user: null, isLoading: false })
    mocks.deleteMovementFromSupabase.mockResolvedValue(true)
    const { result, queryClient } = renderHookWithQueryClient(() => useDeleteMovement())
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')

    await result.current.mutateAsync({ id: 'movement-1', receiptPath: null })

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: financialDataKeys.all })
  })

  it('muestra un toast de error si falla el borrado', async () => {
    mocks.deleteMovementFromSupabase.mockRejectedValue(new Error('No se pudo borrar'))
    const { result } = renderHookWithQueryClient(() => useDeleteMovement())

    await expect(
      result.current.mutateAsync({ id: 'movement-1', receiptPath: null }),
    ).rejects.toThrow('No se pudo borrar')

    expect(mocks.error).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Error al eliminar el movimiento',
        description: 'No se pudo borrar',
      }),
    )
  })
})
