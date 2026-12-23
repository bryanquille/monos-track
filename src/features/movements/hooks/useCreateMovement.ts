import { useMutation, useQueryClient } from '@tanstack/react-query'
import { submitMovementToSupabase } from '../api/movements.api'
import { toast } from '../../../shared/stores/toastStore'
import { useAuthStore } from '../../auth/store/authStore'
import { financialDataKeys } from '../../../shared/lib/queryKeys'

export const useCreateMovement = () => {
  const queryClient = useQueryClient()
  const userId = useAuthStore((state) => state.user?.id)

  return useMutation({
    mutationFn: submitMovementToSupabase,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: userId ? financialDataKeys.user(userId) : financialDataKeys.all,
      })
      toast.success({ title: '¡Movimiento registrado con éxito!' })
    },
    onError: (error) => {
      toast.error({ title: 'Error al registrar el movimiento', description: error.message })
    },
  })
}
