export type {
  CategoryKind,
  CustomCategory,
  NewCustomCategory,
} from '../../../shared/types/categories'

export interface ProfileFormData {
  first_name: string
  last_name: string
}

export interface UserPreferences {
  auto_balance_carry_over: boolean
}

export interface PasswordChangeData {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export interface DeleteAccountData {
  confirmation: string
}
