import type { User } from '@supabase/supabase-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useCreateMovement } from './useCreateMovement'
import { useAuthStore } from '../../auth/store/authStore'
import { financialDataKeys } from '../../../shared/lib/queryKeys'
import { renderHookWithQueryClient } from '../../../test/utils/queryClient'
import type { MovementsData } from '../schemas/movementsSchema'

const mocks = vi.hoisted(() => ({
  submitMovementToSupabase: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}))

vi.mock('../api/movements.api', () => ({
  submitMovementToSupabase: mocks.submitMovementToSupabase,
}))

vi.mock('../../../shared/stores/toastStore', () => ({
  toast: {
    success: mocks.success,
    error: mocks.error,
  },
}))

const movementData: MovementsData = {
  movementType: 'income',
  amount: 100,
  movementDate: '2026-12-12',
  category: 'salary',
  paymentMethod: 'transfer',
  description: 'Nómina',
}

describe('useCreateMovement', () => {
  beforeEach(() => {
    mocks.submitMovementToSupabase.mockReset()
    mocks.success.mockReset()
    mocks.error.mockReset()
    useAuthStore.setState({ user: { id: 'user-1' } as User, isLoading: false })
  })

  it('delega en la API e invalida la caché del usuario', async () => {
    mocks.submitMovementToSupabase.mockResolvedValue(true)
    const { result, queryClient } = renderHookWithQueryClient(() => useCreateMovement())
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')

    await result.current.mutateAsync(movementData)

    expect(mocks.submitMovementToSupabase).toHaveBeenCalledWith(movementData, expect.anything())
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: financialDataKeys.user('user-1'),
    })
    expect(mocks.success).toHaveBeenCalledWith(
      expect.objectContaining({ title: '¡Movimiento registrado con éxito!' }),
    )
  })

  it('invalida toda la caché si no hay usuario', async () => {
    useAuthStore.setState({ user: null, isLoading: false })
    mocks.submitMovementToSupabase.mockResolvedValue(true)
    const { result, queryClient } = renderHookWithQueryClient(() => useCreateMovement())
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')

    await result.current.mutateAsync(movementData)

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: financialDataKeys.all })
  })

  it('muestra un toast de error con el mensaje de la API', async () => {
    mocks.submitMovementToSupabase.mockRejectedValue(new Error('Sin sesión'))
    const { result } = renderHookWithQueryClient(() => useCreateMovement())

    await expect(result.current.mutateAsync(movementData)).rejects.toThrow('Sin sesión')

    expect(mocks.error).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Error al registrar el movimiento',
        description: 'Sin sesión',
      }),
    )
  })
})
