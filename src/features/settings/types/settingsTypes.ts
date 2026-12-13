export type CategoryKind = 'income' | 'expense'

export interface ProfileFormData {
  first_name: string
  last_name: string
}

export interface UserPreferences {
  auto_balance_carry_over: boolean
}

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
  archived_at: string | null
}

export interface NewCustomCategory {
  kind: CategoryKind
  value: string
  label: string
  color?: string | null
  border?: string | null
  emoji?: string | null
}

export interface UpdateCustomCategoryInput {
  id: string
  label: string
  emoji: string | null
}

export interface PasswordChangeData {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export interface DeleteAccountData {
  confirmation: string
}
