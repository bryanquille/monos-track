import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../../shared/constants/constants'
import type { CategoryKind, CustomCategory } from '../types/settingsTypes'

export interface CategoryInfo {
  label: string
  color?: string
  border?: string
  emoji?: string
}

export interface CategoryOption {
  value: string
  label: string
  color?: string
  border?: string
  emoji?: string
}

export type DuplicateCategoryResult =
  | { type: 'none' }
  | { type: 'builtin' }
  | { type: 'custom'; archived: boolean; category: CustomCategory }

const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

export const normalizeEmoji = (emoji: string) => emoji.replace(/\uFE0F/g, '').trim()

export const slugifyCategory = (label: string) =>
  normalizeText(label)
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_')

export const isCategoryActive = (category: CustomCategory) => category.archived_at === null

export const getActiveCategories = (kind: CategoryKind, categories: CustomCategory[]) =>
  categories.filter((category) => category.kind === kind && isCategoryActive(category))

export const findDuplicateCategory = (
  kind: CategoryKind,
  label: string,
  customCategories: CustomCategory[],
  excludeId?: string,
): DuplicateCategoryResult => {
  const normalizedLabel = normalizeText(label)
  const builtInCategories = kind === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES

  const matchesBuiltIn = builtInCategories.some(
    (category) =>
      normalizeText(category.label) === normalizedLabel ||
      normalizeText(category.value) === normalizedLabel,
  )

  if (matchesBuiltIn) return { type: 'builtin' }

  const match = customCategories.find(
    (category) =>
      category.kind === kind &&
      category.id !== excludeId &&
      (normalizeText(category.label) === normalizedLabel ||
        normalizeText(category.value) === normalizedLabel),
  )

  if (match) {
    return { type: 'custom', archived: !isCategoryActive(match), category: match }
  }

  return { type: 'none' }
}

const toCategoryOption = (category: CustomCategory) => ({
  value: category.value,
  label: category.label,
  color: category.color ?? undefined,
  border: category.border ?? undefined,
  emoji: category.emoji ?? undefined,
})

/**
 * Opciones para formularios de movimientos: built-in + custom activas.
 * `includeValue` permite conservar la categoría actual de un movimiento
 * aunque esté archivada (solo para edición).
 */
export const getAvailableCategories = (
  kind: CategoryKind,
  customCategories: CustomCategory[],
  options: { includeValue?: string | null } = {},
): CategoryOption[] => {
  const builtInCategories = kind === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES
  const builtInOptions: CategoryOption[] = builtInCategories.map((category) => {
    const typed = category as {
      value: string
      label: string
      color?: string
      border?: string
      emoji?: string
    }

    return {
      value: typed.value,
      label: typed.label,
      color: typed.color,
      border: typed.border,
      emoji: typed.emoji,
    }
  })
  const activeCustom = getActiveCategories(kind, customCategories)
  const archivedCurrent =
    options.includeValue &&
    !activeCustom.some((category) => category.value === options.includeValue)
      ? customCategories.find(
          (category) =>
            category.kind === kind &&
            category.value === options.includeValue &&
            !isCategoryActive(category),
        )
      : undefined

  const customOptions = (archivedCurrent ? [...activeCustom, archivedCurrent] : activeCustom).map(
    toCategoryOption,
  )

  return [...builtInOptions, ...customOptions]
}

/**
 * Resuelve label, color, borde y emoji de una categoría, incluidas las
 * archivadas, para listados, detalles y dashboard históricos.
 */
export const getCategoryInfo = (
  kind: CategoryKind,
  value: string,
  customCategories: CustomCategory[],
): CategoryInfo => {
  const expense = EXPENSE_CATEGORIES.find((category) => category.value === value)
  if (expense) {
    return {
      label: expense.label,
      color: expense.color,
      border: expense.border,
      emoji: expense.emoji,
    }
  }

  const income = INCOME_CATEGORIES.find((category) => category.value === value)
  if (income) return { label: income.label }

  const custom = customCategories.find(
    (category) => category.kind === kind && category.value === value,
  )

  if (custom) {
    return {
      label: custom.label,
      color: custom.color ?? undefined,
      border: custom.border ?? undefined,
      emoji: custom.emoji ?? undefined,
    }
  }

  return { label: value }
}

/**
 * Emojis ya usados por built-in o custom (activas y archivadas).
 * El emoji de la categoría que se edita se excluye con `excludeId`.
 */
export const getUsedEmojis = (
  kind: CategoryKind,
  customCategories: CustomCategory[],
  excludeId?: string,
) => {
  const used = new Set<string>()

  if (kind === 'expense') {
    for (const category of EXPENSE_CATEGORIES) {
      used.add(normalizeEmoji(category.emoji))
    }
  }

  for (const category of customCategories) {
    if (category.kind !== kind || category.id === excludeId || !category.emoji) continue
    used.add(normalizeEmoji(category.emoji))
  }

  return used
}

export const isEmojiUsed = (
  kind: CategoryKind,
  emoji: string,
  customCategories: CustomCategory[],
  excludeId?: string,
) => {
  const normalized = normalizeEmoji(emoji)
  if (!normalized) return false
  return getUsedEmojis(kind, customCategories, excludeId).has(normalized)
}
