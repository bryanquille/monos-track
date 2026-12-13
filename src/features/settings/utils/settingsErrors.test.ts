import { describe, expect, it } from 'vitest'
import { getCategoryMutationError } from './settingsErrors'

describe('getCategoryMutationError', () => {
  it('traduce el duplicado de nombre', () => {
    const error = getCategoryMutationError(
      {
        code: '23505',
        message:
          'duplicate key value violates unique constraint "user_categories_user_id_kind_value_key"',
      },
      'fallback',
    )

    expect(error.message).toBe('Ya existe una categoría con ese nombre.')
  })

  it('traduce el duplicado de emoji', () => {
    const error = getCategoryMutationError(
      {
        code: '23505',
        message:
          'duplicate key value violates unique constraint "user_categories_user_kind_emoji_key"',
      },
      'fallback',
    )

    expect(error.message).toBe('Ese emoji ya está en uso por otra categoría.')
  })

  it('traduce el check de emoji obligatorio', () => {
    const error = getCategoryMutationError(
      {
        code: '23514',
        message:
          'new row for relation "user_categories" violates check constraint "user_categories_expense_emoji_required"',
      },
      'fallback',
    )

    expect(error.message).toBe('Las categorías de gasto necesitan un emoji.')
  })

  it('usa el mensaje de respaldo para otros errores', () => {
    expect(getCategoryMutationError({ code: '42501', message: 'denied' }, 'fallback').message).toBe(
      'fallback',
    )
    expect(getCategoryMutationError(null, 'fallback').message).toBe('fallback')
  })
})
