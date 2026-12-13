import { describe, expect, it } from 'vitest'
import { createCustomCategorySchema } from './settingsSchemas'

describe('createCustomCategorySchema', () => {
  it('exige emoji en las categorías de gasto', () => {
    const schema = createCustomCategorySchema('expense')

    expect(schema.safeParse({ label: 'Mascotas', emoji: '' }).success).toBe(false)
    expect(schema.safeParse({ label: 'Mascotas', emoji: '🐶' }).success).toBe(true)
  })

  it('permite categorías de ingreso sin emoji', () => {
    const schema = createCustomCategorySchema('income')

    expect(schema.safeParse({ label: 'Bonos', emoji: '' }).success).toBe(true)
  })

  it('valida el largo del nombre', () => {
    const schema = createCustomCategorySchema('income')

    expect(schema.safeParse({ label: 'A', emoji: '' }).success).toBe(false)
    expect(schema.safeParse({ label: 'A'.repeat(41), emoji: '' }).success).toBe(false)
  })
})
