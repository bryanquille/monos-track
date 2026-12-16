import { waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MOVEMENTS_PAGE_SIZE, useMovements } from './useMovements'
import { renderHookWithQueryClient } from '../../../test/utils/queryClient'
import { makeMovement } from '../../../test/factories/movements'

const mocks = vi.hoisted(() => ({
  fetchMovementsPage: vi.fn(),
}))

vi.mock('../api/movements.api', () => ({
  fetchMovementsPage: mocks.fetchMovementsPage,
}))

describe('useMovements', () => {
  beforeEach(() => {
    mocks.fetchMovementsPage.mockReset()
  })

  it('carga la primera página y pide la siguiente al llamar a fetchNextPage', async () => {
    mocks.fetchMovementsPage
      .mockResolvedValueOnce({
        items: [makeMovement({ id: 'movement-1' })],
        totalCount: 2,
        nextPage: 1,
      })
      .mockResolvedValueOnce({
        items: [makeMovement({ id: 'movement-2' })],
        totalCount: 2,
        nextPage: null,
      })

    const { result } = renderHookWithQueryClient(() => useMovements('user-1'))

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(mocks.fetchMovementsPage).toHaveBeenCalledWith({
      userId: 'user-1',
      page: 0,
      pageSize: MOVEMENTS_PAGE_SIZE,
    })
    expect(result.current.hasNextPage).toBe(true)

    void result.current.fetchNextPage()

    await waitFor(() =>
      expect(result.current.data?.pages.flatMap((page) => page.items)).toHaveLength(2),
    )
    expect(mocks.fetchMovementsPage).toHaveBeenLastCalledWith({
      userId: 'user-1',
      page: 1,
      pageSize: MOVEMENTS_PAGE_SIZE,
    })
    expect(result.current.hasNextPage).toBe(false)
  })

  it('no consulta movimientos mientras no hay usuario', () => {
    const { result } = renderHookWithQueryClient(() => useMovements(undefined))

    expect(result.current.isPending).toBe(true)
    expect(mocks.fetchMovementsPage).not.toHaveBeenCalled()
  })

  it('expone el error si falla la carga', async () => {
    mocks.fetchMovementsPage.mockRejectedValueOnce(new Error('Fallo DB'))

    const { result } = renderHookWithQueryClient(() => useMovements('user-1'))

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error?.message).toBe('Fallo DB')
  })
})
