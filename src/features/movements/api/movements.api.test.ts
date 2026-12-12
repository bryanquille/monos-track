import { beforeEach, describe, expect, it, vi } from 'vitest'
import { supabase } from '../../../shared/lib/supabase'
import type { MovementsData } from '../schemas/movementsSchema'
import {
  deleteMovementFromSupabase,
  submitMovementToSupabase,
  updateMovementInSupabase,
} from './movements.api'

interface QueryMock {
  update: ReturnType<typeof vi.fn>
  delete: ReturnType<typeof vi.fn>
  insert: ReturnType<typeof vi.fn>
  eq: ReturnType<typeof vi.fn>
  select: ReturnType<typeof vi.fn>
  maybeSingle: ReturnType<typeof vi.fn>
}

interface BucketMock {
  upload: ReturnType<typeof vi.fn>
  remove: ReturnType<typeof vi.fn>
}

const createQueryMock = (): QueryMock => {
  const query = {} as QueryMock
  query.update = vi.fn(() => query)
  query.delete = vi.fn(() => query)
  query.insert = vi.fn()
  query.eq = vi.fn(() => query)
  query.select = vi.fn(() => query)
  query.maybeSingle = vi.fn()
  return query
}

const movementData: MovementsData = {
  movementType: 'expense',
  amount: 25,
  movementDate: '2026-12-12',
  category: 'food',
  paymentMethod: 'cash',
  description: 'Prueba',
}

const asFileList = (file: File) => ({ 0: file, length: 1 }) as unknown as FileList

describe('movements api defense in depth', () => {
  let query: QueryMock
  let bucket: BucketMock

  beforeEach(() => {
    query = createQueryMock()
    bucket = { upload: vi.fn(), remove: vi.fn() }

    vi.spyOn(supabase, 'from').mockReturnValue(query as never)
    vi.spyOn(supabase.auth, 'getUser').mockResolvedValue({
      data: { user: { id: 'user-1' } },
      error: null,
    } as never)
    vi.spyOn(supabase.storage, 'from').mockReturnValue(bucket as never)
  })

  it('actualiza solo movimientos del usuario y exige una fila afectada', async () => {
    query.maybeSingle.mockResolvedValue({ data: { id: 'movement-1' }, error: null })

    await updateMovementInSupabase({
      id: 'movement-1',
      data: movementData,
      oldReceiptPath: null,
    })

    expect(query.eq).toHaveBeenCalledWith('id', 'movement-1')
    expect(query.eq).toHaveBeenCalledWith('user_id', 'user-1')
    expect(query.select).toHaveBeenCalledWith('id')
  })

  it('falla si el update no afecta ninguna fila', async () => {
    query.maybeSingle.mockResolvedValue({ data: null, error: null })

    await expect(
      updateMovementInSupabase({
        id: 'movement-1',
        data: movementData,
        oldReceiptPath: null,
      }),
    ).rejects.toThrow('No se pudo actualizar el movimiento.')
  })

  it('elimina solo movimientos del usuario y quita el recibo al confirmar la fila', async () => {
    query.maybeSingle.mockResolvedValue({ data: { id: 'movement-1' }, error: null })
    bucket.remove.mockResolvedValue({ error: null })

    await deleteMovementFromSupabase({
      id: 'movement-1',
      receiptPath: 'user-1/receipt.jpg',
    })

    expect(query.eq).toHaveBeenCalledWith('id', 'movement-1')
    expect(query.eq).toHaveBeenCalledWith('user_id', 'user-1')
    expect(query.select).toHaveBeenCalledWith('id')
    expect(bucket.remove).toHaveBeenCalledWith(['user-1/receipt.jpg'])
  })

  it('no toca el recibo si el delete no borra ninguna fila', async () => {
    query.maybeSingle.mockResolvedValue({ data: null, error: null })

    await expect(
      deleteMovementFromSupabase({
        id: 'movement-1',
        receiptPath: 'user-1/receipt.jpg',
      }),
    ).rejects.toThrow('No se pudo eliminar el movimiento.')

    expect(bucket.remove).not.toHaveBeenCalled()
  })

  it('deriva la extension del recibo desde el MIME y no desde el nombre', async () => {
    const file = new File(['contenido'], 'recibo.exe', { type: 'image/jpeg' })
    bucket.upload.mockResolvedValue({ data: { path: 'user-1/recibo.jpg' }, error: null })
    query.insert.mockResolvedValue({ error: null })

    await submitMovementToSupabase({
      ...movementData,
      receiptUpload: asFileList(file),
    })

    expect(bucket.upload).toHaveBeenCalledWith(expect.stringMatching(/^user-1\/\d+-.+\.jpg$/), file)
  })

  it('rechaza un recibo con un MIME no permitido', async () => {
    const file = new File(['contenido'], 'recibo.jpg', { type: 'image/gif' })

    await expect(
      submitMovementToSupabase({
        ...movementData,
        receiptUpload: asFileList(file),
      }),
    ).rejects.toThrow('El comprobante debe ser una imagen JPG, PNG o WEBP.')

    expect(bucket.upload).not.toHaveBeenCalled()
  })
})
