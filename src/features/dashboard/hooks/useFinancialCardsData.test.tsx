import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useFinancialCardsData } from './useFinancialCardsData'
import { makeFinancialData } from '../../../test/factories/dashboard'

const renderCards = (
  financialData: ReturnType<typeof makeFinancialData>[],
  selectedYear: string,
  selectedMonth: string,
) => renderHook(() => useFinancialCardsData({ financialData, selectedYear, selectedMonth }))

describe('useFinancialCardsData', () => {
  it('sin año seleccionado no muestra importes y solo informa la última actualización', () => {
    const created = '2026-12-01T10:00:00.000Z'
    const { result } = renderCards(
      [makeFinancialData({ amount: 10, created_at: created })],
      'noYearSelected',
      'nomonthselected',
    )

    expect(result.current.map((card) => card.cardType)).toEqual(['incomes', 'expenses', 'balance'])
    expect(result.current[0].amount).toBeUndefined()
    expect(result.current[1].amount).toBeUndefined()
    expect(result.current[2].lastUpdatedDate).toBe(new Date(created).getTime())
  })

  it('en vista anual suma el año y compara contra el año anterior', () => {
    const data = [
      makeFinancialData({ amount: 100, movement_type: 'income', movement_date: '2026-03-01' }),
      makeFinancialData({ amount: 40, movement_type: 'expense', movement_date: '2026-04-01' }),
      makeFinancialData({ amount: 50, movement_type: 'income', movement_date: '2025-03-01' }),
      makeFinancialData({ amount: 20, movement_type: 'expense', movement_date: '2025-04-01' }),
    ]

    const { result } = renderCards(data, '2026', 'nomonthselected')

    expect(result.current[0].amount).toBe(100)
    expect(result.current[0].diffText).toBe('+100.00% desde el año pasado')
    expect(result.current[0].trend).toBe('positive')

    expect(result.current[1].amount).toBe(40)
    expect(result.current[1].diffText).toBe('+100.00% desde el año pasado')
    // Subir gastos es una tendencia negativa.
    expect(result.current[1].trend).toBe('negative')

    expect(result.current[2].amount).toBe(60)
  })

  it('en vista mensual compara contra el mes anterior del mismo año', () => {
    const data = [
      makeFinancialData({ amount: 100, movement_type: 'income', movement_date: '2026-11-02' }),
      makeFinancialData({ amount: 90, movement_type: 'income', movement_date: '2026-12-02' }),
      makeFinancialData({ amount: 50, movement_type: 'expense', movement_date: '2026-11-02' }),
      makeFinancialData({ amount: 25, movement_type: 'expense', movement_date: '2026-12-02' }),
    ]

    const { result } = renderCards(data, '2026', 'diciembre')

    expect(result.current[0].amount).toBe(90)
    expect(result.current[0].diffText).toBe('-10.00% desde el mes pasado')
    expect(result.current[0].trend).toBe('negative')

    expect(result.current[1].amount).toBe(25)
    expect(result.current[1].diffText).toBe('-50.00% desde el mes pasado')
    // Bajar gastos es una tendencia positiva.
    expect(result.current[1].trend).toBe('positive')
    expect(result.current[2].amount).toBe(65)
  })

  it('en enero compara con diciembre del año anterior (P1-20)', () => {
    const data = [
      makeFinancialData({ amount: 100, movement_type: 'income', movement_date: '2026-01-02' }),
      makeFinancialData({ amount: 80, movement_type: 'income', movement_date: '2025-12-02' }),
      makeFinancialData({ amount: 30, movement_type: 'expense', movement_date: '2025-12-02' }),
    ]

    const { result } = renderCards(data, '2026', 'enero')

    expect(result.current[0].amount).toBe(100)
    expect(result.current[0].diffText).toBe('+25.00% desde el mes pasado')
    expect(result.current[1].amount).toBe(0)
    expect(result.current[1].diffText).toBe('-100.00% desde el mes pasado')
    expect(result.current[1].trend).toBe('positive')
  })

  it('neutraliza la variación cuando el periodo anterior no tiene importes', () => {
    const data = [
      makeFinancialData({ amount: 10, movement_type: 'income', movement_date: '2026-05-02' }),
    ]

    const { result } = renderCards(data, '2026', 'mayo')

    expect(result.current[0].diffText).toBe('0.00% desde el mes pasado')
    expect(result.current[0].trend).toBe('neutral')
    expect(result.current[1].diffText).toBe('0.00% desde el mes pasado')
    expect(result.current[1].trend).toBe('neutral')
  })
})
