import { useMutation, useQueryClient } from '@tanstack/react-query'
import { customCategoryKeys } from '../../../shared/lib/queryKeys'
import { archiveCustomCategory } from '../api/settings.api'

export const useArchiveCustomCategory = (userId?: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: archiveCustomCategory,
    onSuccess: () => {
      if (!userId) return
      queryClient.invalidateQueries({ queryKey: customCategoryKeys.user(userId) })
    },
  })
}
