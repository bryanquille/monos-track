import { describe, expect, it } from 'vitest'
import { MovementsSchema, createMovementsSchema } from './movementsSchema'

const validMovement = {
  movementType: 'expense' as const,
  amount: 25.5,
  movementDate: '2026-12-12',
  category: 'food',
  paymentMethod: 'cash' as const,
  description: 'Almuerzo',
}

describe('MovementsSchema', () => {
  it('acepta un gasto válido', () => {
    expect(MovementsSchema.safeParse(validMovement).success).toBe(true)
  })

  it('acepta un ingreso con su categoría correspondiente', () => {
    const result = MovementsSchema.safeParse({
      ...validMovement,
      movementType: 'income',
      category: 'salary',
    })

    expect(result.success).toBe(true)
  })

  it('rechaza categorías que no pertenecen al tipo de movimiento', () => {
    const result = MovementsSchema.safeParse({
      ...validMovement,
      movementType: 'income',
      category: 'food',
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes('category'))).toBe(true)
    }
  })

  it('rechaza montos menores o iguales a cero', () => {
    expect(MovementsSchema.safeParse({ ...validMovement, amount: 0 }).success).toBe(false)
    expect(MovementsSchema.safeParse({ ...validMovement, amount: -5 }).success).toBe(false)
  })

  it('usa un mensaje claro cuando la cantidad no es un número', () => {
    const result = MovementsSchema.safeParse({ ...validMovement, amount: 'no-es-un-numero' })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.find((issue) => issue.path.includes('amount'))?.message).toBe(
        'La cantidad es requerida.',
      )
    }
  })

  it('rechaza un recibo que supera los 5 MB', () => {
    const tooBigFile = { size: 5 * 1024 * 1024 + 1, type: 'image/png' } as File
    const fileList = { 0: tooBigFile, length: 1 } as unknown as FileList

    const result = MovementsSchema.safeParse({ ...validMovement, receiptUpload: fileList })

    expect(result.success).toBe(false)
  })

  it('rechaza un recibo con formato no permitido', () => {
    const wrongTypeFile = { size: 1024, type: 'application/pdf' } as File
    const fileList = { 0: wrongTypeFile, length: 1 } as unknown as FileList

    const result = MovementsSchema.safeParse({ ...validMovement, receiptUpload: fileList })

    expect(result.success).toBe(false)
  })

  it('acepta las categorías personalizadas activas del usuario', () => {
    const schema = createMovementsSchema({
      expenseValues: ['food', 'jardineria'],
    })

    expect(schema.safeParse({ ...validMovement, category: 'jardineria' }).success).toBe(true)
    expect(schema.safeParse({ ...validMovement, category: 'viajes' }).success).toBe(false)
  })

  it('mantiene separadas las categorías de ingreso y gasto', () => {
    const schema = createMovementsSchema({
      incomeValues: ['salary', 'bonos'],
      expenseValues: ['food'],
    })

    expect(
      schema.safeParse({ ...validMovement, movementType: 'income', category: 'bonos' }).success,
    ).toBe(true)
    expect(
      schema.safeParse({ ...validMovement, movementType: 'income', category: 'jardineria' })
        .success,
    ).toBe(false)
  })
})
