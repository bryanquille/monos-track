import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useExpensesByCategory } from './useExpensesByCategory'
import { makeCategory } from '../../../test/factories/movements'
import { makeFinancialData } from '../../../test/factories/dashboard'

const renderExpenses = (
  financialData: ReturnType<typeof makeFinancialData>[],
  selectedYear: string,
  selectedMonth: string,
  categories = [] as ReturnType<typeof makeCategory>[],
) =>
  renderHook(() =>
    useExpensesByCategory({ financialData, selectedYear, selectedMonth, categories }),
  )

describe('useExpensesByCategory', () => {
  it('devuelve el estado vacío si no hay año seleccionado', () => {
    const { result } = renderExpenses([], 'noYearSelected', 'nomonthselected')

    expect(result.current).toEqual({
      labels: ['Sin datos para mostrar'],
      data: [],
      colors: [],
      border: [],
    })
  })

  it('en vista anual agrupa por categoría y descarta otros años', () => {
    const data = [
      makeFinancialData({ amount: 10, category: 'food', movement_date: '2026-03-01' }),
      makeFinancialData({ amount: 5, category: 'food', movement_date: '2025-03-01' }),
      makeFinancialData({ amount: 20, category: 'housing', movement_date: '2026-04-01' }),
      makeFinancialData({
        amount: 100,
        category: 'salary',
        movement_type: 'income',
        movement_date: '2026-04-01',
      }),
    ]

    const { result } = renderExpenses(data, '2026', 'nomonthselected')

    expect(result.current.labels).toEqual(['Alimentación', 'Vivienda'])
    expect(result.current.data).toEqual([10, 20])
    expect(result.current.colors).toEqual(['#EF4444', '#0EA5E9'])
  })

  it('en vista mensual filtra por año y mes, sin mezclar años (P0-4)', () => {
    const data = [
      makeFinancialData({ amount: 10, category: 'food', movement_date: '2026-11-05' }),
      makeFinancialData({ amount: 7, category: 'food', movement_date: '2025-11-05' }),
      makeFinancialData({ amount: 3, category: 'food', movement_date: '2026-12-05' }),
    ]

    const { result } = renderExpenses(data, '2026', 'noviembre')

    expect(result.current.labels).toEqual(['Alimentación'])
    expect(result.current.data).toEqual([10])
  })

  it('resuelve categorías custom activas y archivadas', () => {
    const data = [
      makeFinancialData({ amount: 12, category: 'streaming', movement_date: '2026-11-05' }),
    ]
    const categories = [makeCategory({ archived_at: '2026-12-01T10:00:00.000Z' })]

    const { result } = renderExpenses(data, '2026', 'noviembre', categories)

    expect(result.current.labels).toEqual(['Streaming'])
    expect(result.current.data).toEqual([12])
    expect(result.current.colors).toEqual(['#123456'])
    expect(result.current.border).toEqual(['#654321'])
  })

  it('usa el valor original si la categoría es desconocida', () => {
    const data = [makeFinancialData({ amount: 9, category: 'legacy', movement_date: '2026-11-05' })]

    const { result } = renderExpenses(data, '2026', 'noviembre')

    expect(result.current.labels).toEqual(['legacy'])
    expect(result.current.colors).toEqual(['#000000'])
  })

  it('ignora los ingresos', () => {
    const data = [
      makeFinancialData({
        amount: 500,
        category: 'salary',
        movement_type: 'income',
        movement_date: '2026-11-05',
      }),
    ]

    const { result } = renderExpenses(data, '2026', 'nomonthselected')

    expect(result.current.labels).toEqual([])
    expect(result.current.data).toEqual([])
  })
})
