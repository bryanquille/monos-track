export interface FinancialDataListTypes {
  amount: number
  category: string
  created_at: string
  description: string
  id: string
  movement_date: string
  movement_type: 'income' | 'expense'
  payment_method: string
  receipt_path: string | null
  user_id: string
}

export interface MovementsPage {
  items: FinancialDataListTypes[]
  totalCount: number
  nextPage: number | null
}
