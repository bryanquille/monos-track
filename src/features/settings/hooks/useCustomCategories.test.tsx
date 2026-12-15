import { waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useCustomCategories } from './useCustomCategories'
import { customCategoryKeys } from '../../../shared/lib/queryKeys'
import { renderHookWithQueryClient } from '../../../test/utils/queryClient'
import { makeCategory } from '../../../test/factories/movements'

const mocks = vi.hoisted(() => ({
  listCustomCategories: vi.fn(),
}))

vi.mock('../api/settings.api', () => ({
  listCustomCategories: mocks.listCustomCategories,
}))

describe('useCustomCategories', () => {
  beforeEach(() => {
    mocks.listCustomCategories.mockReset()
  })

  it('no consulta la API sin usuario', () => {
    const { result } = renderHookWithQueryClient(() => useCustomCategories(undefined))

    expect(result.current.fetchStatus).toBe('idle')
    expect(mocks.listCustomCategories).not.toHaveBeenCalled()
  })

  it('consulta las categorías del usuario y las cachea por usuario (P0-3)', async () => {
    const categories = [makeCategory()]
    mocks.listCustomCategories.mockResolvedValue(categories)
    const { result } = renderHookWithQueryClient(() => useCustomCategories('user-1'))

    await waitFor(() => expect(result.current.data).toEqual(categories))
    expect(mocks.listCustomCategories).toHaveBeenCalledWith('user-1')
    expect(customCategoryKeys.user('user-1')).toEqual(['user-categories', 'user-1'])
  })

  it('propaga el error de la API', async () => {
    mocks.listCustomCategories.mockRejectedValue(new Error('Fallo DB'))
    const { result } = renderHookWithQueryClient(() => useCustomCategories('user-1'))

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
