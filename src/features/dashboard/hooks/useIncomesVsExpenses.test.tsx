import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useIncomesVsExpenses } from './useIncomesVsExpenses'
import { makeFinancialData } from '../../../test/factories/dashboard'

const renderChart = (
  financialData: ReturnType<typeof makeFinancialData>[],
  selectedYear: string,
  selectedMonth: string,
  currentYear = '2026',
  currentMonth = 12,
) =>
  renderHook(() =>
    useIncomesVsExpenses({
      financialData,
      selectedYear,
      selectedMonth,
      currentYear,
      currentMonth,
    }),
  )

describe('useIncomesVsExpenses', () => {
  it('sin año seleccionado devuelve el estado vacío', () => {
    const { result } = renderChart([], 'noYearSelected', 'nomonthselected')

    expect(result.current).toEqual({
      labels: ['Sin datos para mostrar'],
      incomesValues: [],
      expensesValues: [],
    })
  })

  it('en el año actual muestra solo los meses transcurridos', () => {
    const { result } = renderChart([], '2026', 'nomonthselected', '2026', 3)

    expect(result.current.labels).toEqual(['Enero 2026', 'Febrero 2026', 'Marzo 2026'])
    expect(result.current.incomesValues).toEqual([0, 0, 0])
  })

  it('en un año pasado muestra los 12 meses', () => {
    const { result } = renderChart([], '2025', 'nomonthselected', '2026', 3)

    expect(result.current.labels).toHaveLength(12)
    expect(result.current.labels[0]).toBe('Enero 2025')
    expect(result.current.labels[11]).toBe('Diciembre 2025')
  })

  it('en vista mensual devuelve los últimos 6 meses', () => {
    const { result } = renderChart([], '2026', 'marzo')

    expect(result.current.labels).toEqual([
      'Octubre 2025',
      'Noviembre 2025',
      'Diciembre 2025',
      'Enero 2026',
      'Febrero 2026',
      'Marzo 2026',
    ])
  })

  it('mantiene los datos cuando la ventana de 6 meses cruza el año (P0-5)', () => {
    const data = [
      makeFinancialData({ amount: 100, movement_type: 'income', movement_date: '2025-12-15' }),
      makeFinancialData({ amount: 40, movement_type: 'expense', movement_date: '2026-01-10' }),
      makeFinancialData({ amount: 10, movement_type: 'expense', movement_date: '2026-02-01' }),
    ]

    const { result } = renderChart(data, '2026', 'febrero')

    expect(result.current.labels).toEqual([
      'Septiembre 2025',
      'Octubre 2025',
      'Noviembre 2025',
      'Diciembre 2025',
      'Enero 2026',
      'Febrero 2026',
    ])
    expect(result.current.incomesValues).toEqual([0, 0, 0, 100, 0, 0])
    expect(result.current.expensesValues).toEqual([0, 0, 0, 0, 40, 10])
  })
})
