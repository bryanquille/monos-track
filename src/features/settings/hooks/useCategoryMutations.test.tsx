import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useCreateCustomCategory } from './useCreateCustomCategory'
import { useUpdateCustomCategory } from './useUpdateCustomCategory'
import { useArchiveCustomCategory } from './useArchiveCustomCategory'
import { customCategoryKeys } from '../../../shared/lib/queryKeys'
import { renderHookWithQueryClient } from '../../../test/utils/queryClient'
import { makeCategory } from '../../../test/factories/movements'

const mocks = vi.hoisted(() => ({
  createCustomCategory: vi.fn(),
  updateCustomCategory: vi.fn(),
  archiveCustomCategory: vi.fn(),
}))

vi.mock('../api/settings.api', () => ({
  createCustomCategory: mocks.createCustomCategory,
  updateCustomCategory: mocks.updateCustomCategory,
  archiveCustomCategory: mocks.archiveCustomCategory,
}))

const newCategory = {
  kind: 'expense' as const,
  value: 'streaming',
  label: 'Streaming',
}

describe('mutaciones de categorías custom', () => {
  beforeEach(() => {
    mocks.createCustomCategory.mockReset()
    mocks.updateCustomCategory.mockReset()
    mocks.archiveCustomCategory.mockReset()
  })

  it('crea la categoría e invalida la caché del usuario', async () => {
    mocks.createCustomCategory.mockResolvedValue(makeCategory())
    const { result, queryClient } = renderHookWithQueryClient(() =>
      useCreateCustomCategory('user-1'),
    )
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')

    await result.current.mutateAsync(newCategory)

    expect(mocks.createCustomCategory).toHaveBeenCalledWith(newCategory, expect.anything())
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: customCategoryKeys.user('user-1'),
    })
  })

  it('actualiza la categoría e invalida la caché del usuario', async () => {
    mocks.updateCustomCategory.mockResolvedValue(makeCategory())
    const { result, queryClient } = renderHookWithQueryClient(() =>
      useUpdateCustomCategory('user-1'),
    )
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')

    await result.current.mutateAsync({ id: 'category-1', label: 'Streaming', emoji: '🎬' })

    expect(mocks.updateCustomCategory).toHaveBeenCalledWith(
      { id: 'category-1', label: 'Streaming', emoji: '🎬' },
      expect.anything(),
    )
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: customCategoryKeys.user('user-1'),
    })
  })

  it('archiva la categoría e invalida la caché del usuario', async () => {
    mocks.archiveCustomCategory.mockResolvedValue(makeCategory({ archived_at: '2026-12-15' }))
    const { result, queryClient } = renderHookWithQueryClient(() =>
      useArchiveCustomCategory('user-1'),
    )
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')

    await result.current.mutateAsync('category-1')

    expect(mocks.archiveCustomCategory).toHaveBeenCalledWith('category-1', expect.anything())
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: customCategoryKeys.user('user-1'),
    })
  })

  it.each([
    ['crear', useCreateCustomCategory, mocks.createCustomCategory, newCategory],
    [
      'actualizar',
      useUpdateCustomCategory,
      mocks.updateCustomCategory,
      { id: 'category-1', label: 'Streaming', emoji: null },
    ],
    ['archivar', useArchiveCustomCategory, mocks.archiveCustomCategory, 'category-1'],
  ])('no invalida nada al %s sin usuario', async (_name, hook, api, variables) => {
    api.mockResolvedValue(makeCategory())
    const { result, queryClient } = renderHookWithQueryClient(() => hook(undefined))
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')

    await result.current.mutateAsync(variables as never)

    expect(invalidateSpy).not.toHaveBeenCalled()
  })
})
