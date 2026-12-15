import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useHigherExpenses } from './useHigherExpenses'
import { makeFinancialData } from '../../../test/factories/dashboard'

const renderHigher = (
  financialData: ReturnType<typeof makeFinancialData>[],
  selectedYear: string,
  selectedMonth: string,
) => renderHook(() => useHigherExpenses({ financialData, selectedYear, selectedMonth }))

describe('useHigherExpenses', () => {
  it('devuelve el top 5 de gastos ordenado de mayor a menor', () => {
    const data = ['a', 'b', 'c', 'd', 'e', 'f'].map((category, index) =>
      makeFinancialData({
        amount: (index + 1) * 10,
        category,
        movement_date: '2026-05-01',
      }),
    )

    const { result } = renderHigher(data, '2026', 'nomonthselected')

    expect(result.current.top5Data).toHaveLength(5)
    expect(result.current.top5Data.map((item) => item.value)).toEqual(['f', 'e', 'd', 'c', 'b'])
    expect(result.current.top5Data[0].currentAmount).toBe(60)
  })

  it('compara con el mismo periodo del año anterior', () => {
    const data = [
      makeFinancialData({ amount: 10, category: 'food', movement_date: '2026-05-01' }),
      makeFinancialData({ amount: 4, category: 'food', movement_date: '2025-05-01' }),
    ]

    const { result } = renderHigher(data, '2026', 'nomonthselected')

    expect(result.current.top5Data[0]).toEqual({
      value: 'food',
      currentAmount: 10,
      previousAmount: 4,
    })
  })

  it('en vista mensual compara con el mes anterior del mismo año', () => {
    const data = [
      makeFinancialData({ amount: 10, category: 'food', movement_date: '2026-03-10' }),
      makeFinancialData({ amount: 5, category: 'food', movement_date: '2026-02-10' }),
    ]

    const { result } = renderHigher(data, '2026', 'marzo')

    expect(result.current.top5Data[0]).toEqual({
      value: 'food',
      currentAmount: 10,
      previousAmount: 5,
    })
  })

  it('en enero compara con diciembre del año anterior (P1-20)', () => {
    const data = [
      makeFinancialData({ amount: 10, category: 'food', movement_date: '2026-01-10' }),
      makeFinancialData({ amount: 6, category: 'food', movement_date: '2025-12-10' }),
    ]

    const { result } = renderHigher(data, '2026', 'enero')

    expect(result.current.top5Data[0]).toEqual({
      value: 'food',
      currentAmount: 10,
      previousAmount: 6,
    })
  })

  it('ignora ingresos', () => {
    const data = [
      makeFinancialData({
        amount: 500,
        category: 'salary',
        movement_type: 'income',
        movement_date: '2026-05-01',
      }),
    ]

    const { result } = renderHigher(data, '2026', 'nomonthselected')

    expect(result.current.top5Data).toEqual([])
  })

  it('devuelve vacío sin año, con mes inválido o sin datos', () => {
    const data = [makeFinancialData()]

    expect(renderHigher(data, 'noYearSelected', 'nomonthselected').result.current.top5Data).toEqual(
      [],
    )
    expect(renderHigher(data, '2026', 'mesinvalido').result.current.top5Data).toEqual([])
    expect(renderHigher([], '2026', 'nomonthselected').result.current.top5Data).toEqual([])
  })
})
