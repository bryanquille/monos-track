import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useSignedReceiptUrl } from './useSignedReceiptUrl'
import { supabase } from '../../../shared/lib/supabase'
import { createSupabaseBucketMock } from '../../../test/mocks/supabase'

const renderReceipt = (receiptPath: string | null, isOpen: boolean) =>
  renderHook(
    ({ path, open }: { path: string | null; open: boolean }) =>
      useSignedReceiptUrl({ receiptPath: path, isOpen: open }),
    { initialProps: { path: receiptPath, open: isOpen } },
  )

describe('useSignedReceiptUrl', () => {
  let bucket: ReturnType<typeof createSupabaseBucketMock>

  beforeEach(() => {
    bucket = createSupabaseBucketMock()
    vi.spyOn(supabase.storage, 'from').mockReturnValue(bucket as never)
  })

  it('no pide nada si el movimiento no tiene recibo', async () => {
    const { result } = renderReceipt(null, true)

    await waitFor(() => expect(result.current.isLoadingImage).toBe(false))
    expect(bucket.createSignedUrl).not.toHaveBeenCalled()
    expect(result.current.receiptUrl).toBeNull()
  })

  it('no pide la URL mientras el modal está cerrado', async () => {
    const { result } = renderReceipt('user-1/recibo.jpg', false)

    await waitFor(() => expect(result.current.isLoadingImage).toBe(false))
    expect(bucket.createSignedUrl).not.toHaveBeenCalled()
    expect(result.current.receiptUrl).toBeNull()
  })

  it('devuelve la URL firmada al abrir con recibo', async () => {
    bucket.createSignedUrl.mockResolvedValue({
      data: { signedUrl: 'https://firmada/recibo.jpg' },
      error: null,
    })

    const { result } = renderReceipt('user-1/recibo.jpg', true)

    await waitFor(() => expect(result.current.receiptUrl).toBe('https://firmada/recibo.jpg'))
    expect(bucket.createSignedUrl).toHaveBeenCalledWith('user-1/recibo.jpg', 60)
    expect(result.current.isLoadingImage).toBe(false)
  })

  it('oculta la URL y deja de cargar si falla la firma', async () => {
    bucket.createSignedUrl.mockResolvedValue({ data: null, error: { message: 'fallo' } })

    const { result } = renderReceipt('user-1/recibo.jpg', true)

    await waitFor(() => expect(result.current.isLoadingImage).toBe(false))
    expect(result.current.receiptUrl).toBeNull()
  })

  it('deja de exponer la URL cuando el modal se cierra', async () => {
    bucket.createSignedUrl.mockResolvedValue({
      data: { signedUrl: 'https://firmada/recibo.jpg' },
      error: null,
    })

    const { result, rerender } = renderReceipt('user-1/recibo.jpg', true)
    await waitFor(() => expect(result.current.receiptUrl).toBe('https://firmada/recibo.jpg'))

    rerender({ path: 'user-1/recibo.jpg', open: false })

    expect(result.current.receiptUrl).toBeNull()
  })
})
