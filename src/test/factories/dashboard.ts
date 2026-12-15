import type { FinancialDataTypes } from '../../features/dashboard/types/dashboardTypes'

export const makeFinancialData = (
  overrides: Partial<FinancialDataTypes> = {},
): FinancialDataTypes => ({
  amount: 10,
  movement_type: 'expense',
  movement_date: '2026-11-15',
  category: 'food',
  created_at: '2026-11-15T10:00:00.000Z',
  ...overrides,
})
