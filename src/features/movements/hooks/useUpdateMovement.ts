import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from '../../../shared/stores/toastStore'
import {
  updateMovementInSupabase,
  type updateMovementInSupabasePropsTypes,
} from '../api/movements.api'
import { useAuthStore } from '../../auth/store/authStore'
import { financialDataKeys } from '../../../shared/lib/queryKeys'

export const useUpdateMovement = () => {
  const queryClient = useQueryClient()
  const userId = useAuthStore((state) => state.user?.id)

  return useMutation({
    mutationFn: async ({ id, data, oldReceiptPath }: updateMovementInSupabasePropsTypes) => {
      if (!id) {
        throw new Error('No se pudo identificar el movimiento a actualizar.')
      }

      return await updateMovementInSupabase({ id, data, oldReceiptPath })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: userId ? financialDataKeys.user(userId) : financialDataKeys.all,
      })
      toast.success({ title: '¡Movimiento actualizado con éxito!' })
    },
    onError: (error) => {
      toast.error({ title: 'Error al actualizar el movimiento', description: error.message })
    },
  })
}
