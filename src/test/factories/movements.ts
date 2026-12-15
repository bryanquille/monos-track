import type { FinancialDataListTypes } from '../../features/movements/pages/MovementsRegisterPage'
import type { CustomCategory } from '../../features/settings/types/settingsTypes'

export const makeMovement = (
  overrides: Partial<FinancialDataListTypes> = {},
): FinancialDataListTypes => ({
  amount: 42.5,
  category: 'food',
  created_at: '2026-12-12T10:00:00.000Z',
  description: 'Almuerzo',
  id: 'movement-1',
  movement_date: '2026-12-12',
  movement_type: 'expense',
  payment_method: 'cash',
  receipt_path: null,
  user_id: 'user-1',
  ...overrides,
})

export const makeCategory = (overrides: Partial<CustomCategory> = {}): CustomCategory => ({
  id: 'category-1',
  user_id: 'user-1',
  kind: 'expense',
  value: 'streaming',
  label: 'Streaming',
  color: '#123456',
  border: '#654321',
  emoji: '🎬',
  created_at: '2026-12-01T10:00:00.000Z',
  archived_at: null,
  ...overrides,
})
