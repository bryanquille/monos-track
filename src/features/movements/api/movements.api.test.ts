import { beforeEach, describe, expect, it, vi } from 'vitest'
import { supabase } from '../../../shared/lib/supabase'
import type { MovementsData } from '../schemas/movementsSchema'
import {
  deleteMovementFromSupabase,
  fetchMovementsPage,
  submitMovementToSupabase,
  updateMovementInSupabase,
} from './movements.api'

interface QueryMock {
  update: ReturnType<typeof vi.fn>
  delete: ReturnType<typeof vi.fn>
  insert: ReturnType<typeof vi.fn>
  eq: ReturnType<typeof vi.fn>
  select: ReturnType<typeof vi.fn>
  order: ReturnType<typeof vi.fn>
  range: ReturnType<typeof vi.fn>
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
  query.order = vi.fn(() => query)
  query.range = vi.fn()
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

  it('borra el recibo anterior solo después de confirmar el update (P1-9)', async () => {
    const file = new File(['contenido'], 'nuevo.png', { type: 'image/png' })
    bucket.upload.mockResolvedValue({ data: { path: 'user-1/nuevo.png' }, error: null })
    bucket.remove.mockResolvedValue({ error: null })
    query.maybeSingle.mockResolvedValue({ data: { id: 'movement-1' }, error: null })

    await updateMovementInSupabase({
      id: 'movement-1',
      data: { ...movementData, receiptUpload: asFileList(file) },
      oldReceiptPath: 'user-1/anterior.jpg',
    })

    expect(bucket.remove).toHaveBeenCalledWith(['user-1/anterior.jpg'])
    expect(query.update).toHaveBeenCalledWith(
      expect.objectContaining({ receipt_path: 'user-1/nuevo.png' }),
    )
  })

  it('si falla la DB tras subir, limpia el recibo nuevo y conserva el anterior (P1-9)', async () => {
    const file = new File(['contenido'], 'nuevo.png', { type: 'image/png' })
    bucket.upload.mockResolvedValue({ data: { path: 'user-1/nuevo.png' }, error: null })
    bucket.remove.mockResolvedValue({ error: null })
    query.maybeSingle.mockResolvedValue({ data: null, error: null })

    await expect(
      updateMovementInSupabase({
        id: 'movement-1',
        data: { ...movementData, receiptUpload: asFileList(file) },
        oldReceiptPath: 'user-1/anterior.jpg',
      }),
    ).rejects.toThrow('No se pudo actualizar el movimiento.')

    expect(bucket.remove).toHaveBeenCalledTimes(1)
    expect(bucket.remove).toHaveBeenCalledWith(['user-1/nuevo.png'])
    expect(bucket.remove).not.toHaveBeenCalledWith(['user-1/anterior.jpg'])
  })

  it('conserva el recibo actual cuando no se sube uno nuevo', async () => {
    query.maybeSingle.mockResolvedValue({ data: { id: 'movement-1' }, error: null })

    await updateMovementInSupabase({
      id: 'movement-1',
      data: movementData,
      oldReceiptPath: 'user-1/anterior.jpg',
    })

    expect(bucket.upload).not.toHaveBeenCalled()
    expect(bucket.remove).not.toHaveBeenCalled()
    expect(query.update).toHaveBeenCalledWith(
      expect.objectContaining({ receipt_path: 'user-1/anterior.jpg' }),
    )
  })

  it('si falla la subida, no toca la DB ni el recibo anterior', async () => {
    const file = new File(['contenido'], 'nuevo.png', { type: 'image/png' })
    bucket.upload.mockResolvedValue({ data: null, error: { message: 'fallo' } })

    await expect(
      updateMovementInSupabase({
        id: 'movement-1',
        data: { ...movementData, receiptUpload: asFileList(file) },
        oldReceiptPath: 'user-1/anterior.jpg',
      }),
    ).rejects.toThrow('No se pudo subir el nuevo comprobante.')

    expect(query.update).not.toHaveBeenCalled()
    expect(bucket.remove).not.toHaveBeenCalled()
  })

  it('elimina la fila sin tocar Storage si el movimiento no tiene recibo', async () => {
    query.maybeSingle.mockResolvedValue({ data: { id: 'movement-1' }, error: null })

    await deleteMovementFromSupabase({ id: 'movement-1', receiptPath: null })

    expect(bucket.remove).not.toHaveBeenCalled()
  })

  it('rechaza la operación sin sesión antes de tocar la DB', async () => {
    vi.spyOn(supabase.auth, 'getUser').mockResolvedValue({
      data: { user: null },
      error: { message: 'sin sesión' },
    } as never)

    await expect(
      updateMovementInSupabase({
        id: 'movement-1',
        data: movementData,
        oldReceiptPath: null,
      }),
    ).rejects.toThrow('No se puede verificar tu sesión.')

    expect(supabase.from).not.toHaveBeenCalled()
  })
})

describe('fetchMovementsPage', () => {
  let query: QueryMock

  beforeEach(() => {
    query = createQueryMock()
    vi.spyOn(supabase, 'from').mockReturnValue(query as never)
  })

  it('pide una página ordenada de forma estable y calcula la siguiente', async () => {
    const rows = [{ id: 'movement-1' }, { id: 'movement-2' }]
    query.range.mockResolvedValue({ data: rows, error: null, count: 25 })

    const result = await fetchMovementsPage({ userId: 'user-1', page: 0, pageSize: 10 })

    expect(query.select).toHaveBeenCalledWith('*', { count: 'exact' })
    expect(query.eq).toHaveBeenCalledWith('user_id', 'user-1')
    expect(query.order).toHaveBeenNthCalledWith(1, 'movement_date', { ascending: false })
    expect(query.order).toHaveBeenNthCalledWith(2, 'created_at', { ascending: false })
    expect(query.order).toHaveBeenNthCalledWith(3, 'id', { ascending: false })
    expect(query.range).toHaveBeenCalledWith(0, 9)
    expect(result).toEqual({ items: rows, totalCount: 25, nextPage: 1 })
  })

  it('devuelve nextPage null cuando ya no hay más filas', async () => {
    const rows = [{ id: 'movement-21' }]
    query.range.mockResolvedValue({ data: rows, error: null, count: 21 })

    const result = await fetchMovementsPage({ userId: 'user-1', page: 2, pageSize: 10 })

    expect(query.range).toHaveBeenCalledWith(20, 29)
    expect(result).toEqual({ items: rows, totalCount: 21, nextPage: null })
  })

  it('tolera una respuesta sin filas ni total', async () => {
    query.range.mockResolvedValue({ data: null, error: null, count: null })

    const result = await fetchMovementsPage({ userId: 'user-1', page: 0, pageSize: 10 })

    expect(result).toEqual({ items: [], totalCount: 0, nextPage: null })
  })

  it('propaga el error al cargar una página', async () => {
    query.range.mockResolvedValue({ data: null, error: { message: 'Fallo DB' }, count: null })

    await expect(fetchMovementsPage({ userId: 'user-1', page: 0, pageSize: 10 })).rejects.toThrow(
      'Fallo DB',
    )
  })
})
