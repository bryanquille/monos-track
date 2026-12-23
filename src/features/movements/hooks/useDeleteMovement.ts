import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  deleteMovementFromSupabase,
  type deleteMovementFromSupabasePropsTypes,
} from '../api/movements.api'
import { toast } from '../../../shared/stores/toastStore'
import { useAuthStore } from '../../auth/store/authStore'
import { financialDataKeys } from '../../../shared/lib/queryKeys'

export const useDeleteMovement = () => {
  const queryClient = useQueryClient()
  const userId = useAuthStore((state) => state.user?.id)

  return useMutation({
    mutationFn: async ({ id, receiptPath }: deleteMovementFromSupabasePropsTypes) => {
      return await deleteMovementFromSupabase({ id, receiptPath })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: userId ? financialDataKeys.user(userId) : financialDataKeys.all,
      })
      toast.success({ title: '¡Movimiento eliminado con éxito!' })
    },
    onError: (error) => {
      toast.error({ title: 'Error al eliminar el movimiento', description: error.message })
    },
  })
}
