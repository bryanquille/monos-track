import { useQuery } from '@tanstack/react-query'
import { listCustomCategories } from '../api/categories.api'

export const useCustomCategories = (userId?: string) =>
  useQuery({
    queryKey: ['user-categories', userId],
    queryFn: () => listCustomCategories(userId as string),
    enabled: Boolean(userId),
  })
