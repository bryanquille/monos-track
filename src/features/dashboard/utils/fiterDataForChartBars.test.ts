import { describe, expect, it } from 'vitest'
import { MONTH_NAMES } from '../../../shared/constants/constants'
import type { FinancialDataTypes } from '../types/dashboardTypes'
import { filterDataForChartBars } from './fiterDataForChartBars'

const movement = (
  movement_date: string,
  movement_type: 'income' | 'expense',
  amount: number,
): FinancialDataTypes => ({
  amount,
  category: 'food',
  created_at: `${movement_date}T00:00:00.000Z`,
  movement_date,
  movement_type,
})

describe('filterDataForChartBars', () => {
  it('incluye datos del año anterior en la ventana de últimos 6 meses', () => {
    const data = [
      movement('2025-12-15', 'income', 100),
      movement('2026-01-10', 'expense', 40),
      movement('2026-02-01', 'expense', 10),
    ]

    const result = filterDataForChartBars(data, '2026', 'Febrero', 12, MONTH_NAMES, 'lastSix')

    expect(result.labels).toEqual([
      'Septiembre 2025',
      'Octubre 2025',
      'Noviembre 2025',
      'Diciembre 2025',
      'Enero 2026',
      'Febrero 2026',
    ])
    expect(result.incomesValues).toEqual([0, 0, 0, 100, 0, 0])
    expect(result.expensesValues).toEqual([0, 0, 0, 0, 40, 10])
  })

  it('usa solo los meses transcurridos cuando neededMonths es available', () => {
    const result = filterDataForChartBars([], '2026', 'Diciembre', 2, MONTH_NAMES, 'available')

    expect(result.labels).toEqual(['Enero 2026', 'Febrero 2026'])
  })
})
