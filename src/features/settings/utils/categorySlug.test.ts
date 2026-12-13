import { describe, expect, it } from 'vitest'
import type { CustomCategory } from '../types/settingsTypes'
import {
  findDuplicateCategory,
  getAvailableCategories,
  getCategoryInfo,
  getUsedEmojis,
  isEmojiUsed,
  normalizeEmoji,
  slugifyCategory,
} from './categorySlug'

const buildCategory = (overrides: Partial<CustomCategory> = {}): CustomCategory => ({
  id: 'category-1',
  user_id: 'user-1',
  kind: 'expense',
  value: 'jardineria',
  label: 'Jardinería',
  color: '#8B5CF6',
  border: '#6D28D9',
  emoji: '🌱',
  created_at: '2026-12-12T00:00:00.000Z',
  archived_at: null,
  ...overrides,
})

describe('categorySlug', () => {
  it('normaliza acentos y espacios en los identificadores', () => {
    expect(slugifyCategory('  Alimentación  ')).toBe('alimentacion')
    expect(slugifyCategory('Salud y Cuidado')).toBe('salud_y_cuidado')
  })

  it('quita el selector de variación al normalizar emojis', () => {
    expect(normalizeEmoji(' ❤️ ')).toBe('❤')
    expect(normalizeEmoji('🐶')).toBe('🐶')
  })

  it('detecta duplicados con categorías integradas', () => {
    expect(findDuplicateCategory('expense', 'Alimentación', [])).toEqual({ type: 'builtin' })
  })

  it('detecta duplicados con categorías personalizadas y su estado archivado', () => {
    const archived = buildCategory({ archived_at: '2026-12-13T00:00:00.000Z' })

    expect(findDuplicateCategory('expense', 'Jardinería', [archived])).toMatchObject({
      type: 'custom',
      archived: true,
    })
  })

  it('ignora la categoría que se está editando al buscar duplicados', () => {
    const category = buildCategory()

    expect(findDuplicateCategory('expense', 'Jardinería', [category], category.id)).toEqual({
      type: 'none',
    })
  })

  it('incluye solo categorías activas en los formularios', () => {
    const active = buildCategory()
    const archived = buildCategory({
      id: 'category-2',
      value: 'viajes',
      label: 'Viajes',
      emoji: '✈️',
      archived_at: '2026-12-13T00:00:00.000Z',
    })

    const values = getAvailableCategories('expense', [active, archived]).map((item) => item.value)

    expect(values).toContain('jardineria')
    expect(values).not.toContain('viajes')
  })

  it('conserva la categoría archivada actual al editar un movimiento', () => {
    const archived = buildCategory({
      value: 'viajes',
      label: 'Viajes',
      emoji: '✈️',
      archived_at: '2026-12-13T00:00:00.000Z',
    })

    const options = getAvailableCategories('expense', [archived], { includeValue: 'viajes' })

    expect(options.find((item) => item.value === 'viajes')).toMatchObject({
      label: 'Viajes',
      emoji: '✈️',
    })
  })

  it('resuelve información de categorías personalizadas archivadas', () => {
    const archived = buildCategory({ archived_at: '2026-12-13T00:00:00.000Z' })

    expect(getCategoryInfo('expense', 'jardineria', [archived])).toEqual({
      label: 'Jardinería',
      color: '#8B5CF6',
      border: '#6D28D9',
      emoji: '🌱',
    })
  })

  it('reserva los emojis usados por integradas y personalizadas', () => {
    const category = buildCategory()
    const used = getUsedEmojis('expense', [category])

    expect(used.has(normalizeEmoji('🍴'))).toBe(true)
    expect(used.has('🌱')).toBe(true)
    expect(isEmojiUsed('expense', '🌱', [category])).toBe(true)
    expect(isEmojiUsed('expense', '🌱', [category], category.id)).toBe(false)
  })
})
