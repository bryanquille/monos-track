import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createCustomCategory } from '../../../shared/api/categories.api'

export const useCreateCustomCategory = (userId?: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createCustomCategory,
    onSuccess: () => {
      if (!userId) return
      queryClient.invalidateQueries({ queryKey: ['user-categories', userId] })
    },
  })
}
