import { useMutation, useQueryClient } from "@tanstack/react-query";
import { submitMovementToSupabase } from "../api/movements.api";
import { sileo } from "sileo";
import { useAuthStore } from "../../auth/store/authStore";
import { financialDataKeys } from "../../../shared/lib/queryKeys";

export const useCreateMovement = () => {
  const queryClient = useQueryClient()
  const userId = useAuthStore((state) => state.user?.id)

  return useMutation({
    mutationFn: submitMovementToSupabase,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: userId ? financialDataKeys.user(userId) : financialDataKeys.all
      })
      sileo.success({ title: '¡Movimiento registrado con exito!' })
      console.log('Movimiento registrado con exito')
    },
    onError: (error) => {
      sileo.error({ title: 'Error al registrar el movimiento', description: error.message })
      console.log(error.message)
    }
  })
}
