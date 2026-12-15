import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'

export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 0,
        gcTime: Infinity,
      },
      mutations: {
        retry: false,
      },
    },
  })

export const createQueryWrapper = () => {
  const queryClient = createTestQueryClient()

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )

  return { queryClient, wrapper }
}

export const renderWithQueryClient = (ui: ReactNode) => {
  const { queryClient, wrapper } = createQueryWrapper()

  return {
    queryClient,
    ...render(ui, { wrapper }),
  }
}

export const renderHookWithQueryClient = <TResult, TProps>(
  hook: (props: TProps) => TResult,
  options: { initialProps?: TProps } = {},
) => {
  const { queryClient, wrapper } = createQueryWrapper()

  return {
    queryClient,
    ...renderHook(hook, { wrapper, initialProps: options.initialProps }),
  }
}
