import { useInfiniteQuery } from '@tanstack/react-query'
import { fetchMovementsPage } from '../api/movements.api'
import { financialDataKeys } from '../../../shared/lib/queryKeys'

export const MOVEMENTS_PAGE_SIZE = 10

export const useMovements = (userId: string | undefined) =>
  useInfiniteQuery({
    queryKey: financialDataKeys.movements(userId ?? ''),
    enabled: Boolean(userId),
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      fetchMovementsPage({
        userId: userId as string,
        page: pageParam,
        pageSize: MOVEMENTS_PAGE_SIZE,
      }),
    getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
  })
