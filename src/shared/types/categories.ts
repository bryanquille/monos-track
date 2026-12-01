export type CategoryKind = 'income' | 'expense'

export interface CustomCategory {
  id: string
  user_id: string
  kind: CategoryKind
  value: string
  label: string
  color: string | null
  border: string | null
  emoji: string | null
  created_at: string
}

export interface NewCustomCategory {
  kind: CategoryKind
  value: string
  label: string
  color?: string | null
  border?: string | null
  emoji?: string | null
}

export interface CategoryOption {
  value: string
  label: string
  color?: string
  border?: string
  emoji?: string
}
