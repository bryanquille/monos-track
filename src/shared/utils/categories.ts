import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from '../constants/constants'
import type {
  CategoryKind,
  CategoryOption,
  CustomCategory,
} from '../types/categories'

const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

export const slugifyCategory = (label: string) =>
  normalizeText(label)
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_')

export const isDuplicateCategory = (
  kind: CategoryKind,
  label: string,
  customCategories: CustomCategory[],
) => {
  const normalizedLabel = normalizeText(label)
  const builtInCategories = kind === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES

  const matchesBuiltIn = builtInCategories.some(
    (category) =>
      normalizeText(category.label) === normalizedLabel ||
      normalizeText(category.value) === normalizedLabel,
  )

  if (matchesBuiltIn) return true

  return customCategories.some(
    (category) =>
      category.kind === kind &&
      (normalizeText(category.label) === normalizedLabel ||
        normalizeText(category.value) === normalizedLabel),
  )
}

export const getAvailableCategories = (
  kind: CategoryKind,
  customCategories: CustomCategory[] = [],
): CategoryOption[] => {
  const builtInCategories = kind === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES

  return [
    ...builtInCategories,
    ...customCategories
      .filter((category) => category.kind === kind)
      .map((category) => ({
        value: category.value,
        label: category.label,
        color: category.color ?? undefined,
        border: category.border ?? undefined,
        emoji: category.emoji ?? undefined,
      })),
  ]
}

export const getCategoryMeta = (
  kind: CategoryKind,
  value: string,
  customCategories: CustomCategory[] = [],
) => getAvailableCategories(kind, customCategories).find((category) => category.value === value)

export const getCategoryLabel = (
  kind: CategoryKind,
  value: string,
  customCategories: CustomCategory[] = [],
) => getCategoryMeta(kind, value, customCategories)?.label ?? value
