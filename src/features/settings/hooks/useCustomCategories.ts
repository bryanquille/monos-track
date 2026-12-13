import { useQuery } from '@tanstack/react-query'
import { customCategoryKeys } from '../../../shared/lib/queryKeys'
import { listCustomCategories } from '../api/settings.api'

export const useCustomCategories = (userId?: string) =>
  useQuery({
    queryKey: customCategoryKeys.user(userId ?? ''),
    queryFn: () => listCustomCategories(userId as string),
    enabled: Boolean(userId),
  })
