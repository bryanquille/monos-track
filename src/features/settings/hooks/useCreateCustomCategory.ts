import { useMutation, useQueryClient } from '@tanstack/react-query'
import { customCategoryKeys } from '../../../shared/lib/queryKeys'
import { createCustomCategory } from '../api/settings.api'

export const useCreateCustomCategory = (userId?: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createCustomCategory,
    onSuccess: () => {
      if (!userId) return
      queryClient.invalidateQueries({ queryKey: customCategoryKeys.user(userId) })
    },
  })
}
