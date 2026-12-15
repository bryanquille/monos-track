import { vi } from 'vitest'

export interface SupabaseQueryMock {
  insert: ReturnType<typeof vi.fn>
  update: ReturnType<typeof vi.fn>
  delete: ReturnType<typeof vi.fn>
  select: ReturnType<typeof vi.fn>
  eq: ReturnType<typeof vi.fn>
  order: ReturnType<typeof vi.fn>
  single: ReturnType<typeof vi.fn>
  maybeSingle: ReturnType<typeof vi.fn>
}

export const createSupabaseQueryMock = (): SupabaseQueryMock => {
  const query = {} as SupabaseQueryMock

  query.insert = vi.fn(() => query)
  query.update = vi.fn(() => query)
  query.delete = vi.fn(() => query)
  query.select = vi.fn(() => query)
  query.eq = vi.fn(() => query)
  query.order = vi.fn(() => query)
  query.single = vi.fn()
  query.maybeSingle = vi.fn()

  return query
}

export interface SupabaseBucketMock {
  upload: ReturnType<typeof vi.fn>
  remove: ReturnType<typeof vi.fn>
  createSignedUrl: ReturnType<typeof vi.fn>
}

export const createSupabaseBucketMock = (): SupabaseBucketMock => ({
  upload: vi.fn(),
  remove: vi.fn(),
  createSignedUrl: vi.fn(),
})
