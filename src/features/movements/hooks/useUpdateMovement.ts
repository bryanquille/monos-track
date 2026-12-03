import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sileo } from "sileo";
import { updateMovementInSupabase, type updateMovementInSupabasePropsTypes } from "../api/movements.api";

export const useUpdateMovement = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      data,
      oldReceiptPath
    }: updateMovementInSupabasePropsTypes) => {
      if (!id) {
        throw new Error('No se pudo identificar el movimiento a actualizar.')
      }

      return await updateMovementInSupabase({ id, data, oldReceiptPath })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['financial-data'] })
      sileo.success({ title: '¡Movimiento actualizado con exito!' })
      console.log('Movimiento actualizado con exito')
    },
    onError: (error) => {
      sileo.error({ title: 'Error al actualizar el movimiento', description: error.message })
      console.log('Error al actualizar el movimiento:', error.message)
    }
  })
}