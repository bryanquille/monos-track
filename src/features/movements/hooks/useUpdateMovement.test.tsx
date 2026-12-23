import type { User } from '@supabase/supabase-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useUpdateMovement } from './useUpdateMovement'
import { useAuthStore } from '../../auth/store/authStore'
import { financialDataKeys } from '../../../shared/lib/queryKeys'
import { renderHookWithQueryClient } from '../../../test/utils/queryClient'
import type { MovementOutput } from '../schemas/movementsSchema'

const mocks = vi.hoisted(() => ({
  updateMovementInSupabase: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}))

vi.mock('../api/movements.api', () => ({
  updateMovementInSupabase: mocks.updateMovementInSupabase,
}))

vi.mock('../../../shared/stores/toastStore', () => ({
  toast: {
    success: mocks.success,
    error: mocks.error,
  },
}))

const movementData: MovementOutput = {
  movementType: 'expense',
  amount: 25,
  movementDate: '2026-12-12',
  category: 'food',
  paymentMethod: 'cash',
  description: 'Prueba',
}

describe('useUpdateMovement', () => {
  beforeEach(() => {
    mocks.updateMovementInSupabase.mockReset()
    mocks.success.mockReset()
    mocks.error.mockReset()
    useAuthStore.setState({ user: { id: 'user-1' } as User, isLoading: false })
  })

  it('actualiza un movimiento sin recibo (P0-1)', async () => {
    mocks.updateMovementInSupabase.mockResolvedValue(true)
    const { result, queryClient } = renderHookWithQueryClient(() => useUpdateMovement())
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')

    await result.current.mutateAsync({ id: 'movement-1', data: movementData, oldReceiptPath: null })

    expect(mocks.updateMovementInSupabase).toHaveBeenCalledWith({
      id: 'movement-1',
      data: movementData,
      oldReceiptPath: null,
    })
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: financialDataKeys.user('user-1'),
    })
    expect(mocks.success).toHaveBeenCalledWith(
      expect.objectContaining({ title: '¡Movimiento actualizado con éxito!' }),
    )
  })

  it('rechaza la mutación si no hay id y no llama a la API', async () => {
    const { result } = renderHookWithQueryClient(() => useUpdateMovement())

    await expect(
      result.current.mutateAsync({ id: undefined, data: movementData, oldReceiptPath: null }),
    ).rejects.toThrow('No se pudo identificar el movimiento a actualizar.')

    expect(mocks.updateMovementInSupabase).not.toHaveBeenCalled()
  })

  it('invalida toda la caché financiera si no hay usuario en el store', async () => {
    useAuthStore.setState({ user: null, isLoading: false })
    mocks.updateMovementInSupabase.mockResolvedValue(true)
    const { result, queryClient } = renderHookWithQueryClient(() => useUpdateMovement())
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')

    await result.current.mutateAsync({ id: 'movement-1', data: movementData, oldReceiptPath: null })

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: financialDataKeys.all })
  })

  it('muestra un toast de error con el mensaje de la API', async () => {
    mocks.updateMovementInSupabase.mockRejectedValue(new Error('Fallo de red'))
    const { result } = renderHookWithQueryClient(() => useUpdateMovement())

    await expect(
      result.current.mutateAsync({ id: 'movement-1', data: movementData, oldReceiptPath: null }),
    ).rejects.toThrow('Fallo de red')

    expect(mocks.success).not.toHaveBeenCalled()
    expect(mocks.error).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Error al actualizar el movimiento',
        description: 'Fallo de red',
      }),
    )
  })
})
