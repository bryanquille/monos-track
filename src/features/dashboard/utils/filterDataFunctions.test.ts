import { describe, expect, it } from 'vitest'
import {
  getDataByMonth,
  getDataByYear,
  getLastUpdatesDate,
  getTotalExpenseFromData,
  getTotalIncomeFromData,
} from './filterDataFunctions'
import { makeFinancialData } from '../../../test/factories/dashboard'

const data = [
  makeFinancialData({ amount: 10, movement_date: '2026-11-01' }),
  makeFinancialData({ amount: 20, movement_date: '2025-11-01' }),
  makeFinancialData({ amount: 30, movement_date: '2026-12-01' }),
]

describe('filterDataFunctions', () => {
  it('filtra por año', () => {
    const result = getDataByYear(data, '2026')

    expect(result).toHaveLength(2)
    expect(result.every((item) => item.movement_date.startsWith('2026'))).toBe(true)
  })

  it('filtra por mes', () => {
    const result = getDataByMonth(data, '11')

    expect(result).toHaveLength(2)
  })

  it('suma ingresos y gastos', () => {
    const mixed = [
      makeFinancialData({ amount: 100, movement_type: 'income' }),
      makeFinancialData({ amount: 40, movement_type: 'expense' }),
      makeFinancialData({ amount: 25, movement_type: 'expense' }),
    ]

    expect(getTotalIncomeFromData(mixed)).toBe(100)
    expect(getTotalExpenseFromData(mixed)).toBe(65)
  })

  it('devuelve 0 cuando no hay datos', () => {
    expect(getLastUpdatesDate(undefined)).toBe(0)
    expect(getLastUpdatesDate([])).toBe(0)
  })

  it('devuelve la fecha de creación más reciente', () => {
    const result = getLastUpdatesDate([
      makeFinancialData({ created_at: '2026-11-01T10:00:00.000Z' }),
      makeFinancialData({ created_at: '2026-12-01T10:00:00.000Z' }),
      makeFinancialData({ created_at: '2026-10-01T10:00:00.000Z' }),
    ])

    expect(result).toBe(new Date('2026-12-01T10:00:00.000Z').getTime())
  })

  it('no muta el array original', () => {
    const input = [
      makeFinancialData({ created_at: '2026-11-01T10:00:00.000Z' }),
      makeFinancialData({ created_at: '2026-12-01T10:00:00.000Z' }),
    ]
    const originalOrder = input.map((item) => item.created_at)

    getLastUpdatesDate(input)

    expect(input.map((item) => item.created_at)).toEqual(originalOrder)
  })
})
