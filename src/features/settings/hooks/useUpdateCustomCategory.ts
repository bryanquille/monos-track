import { useMutation, useQueryClient } from '@tanstack/react-query'
import { customCategoryKeys } from '../../../shared/lib/queryKeys'
import { updateCustomCategory } from '../api/settings.api'

export const useUpdateCustomCategory = (userId?: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateCustomCategory,
    onSuccess: () => {
      if (!userId) return
      queryClient.invalidateQueries({ queryKey: customCategoryKeys.user(userId) })
    },
  })
}
