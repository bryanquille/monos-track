import { describe, expect, it } from 'vitest'
import { customCategoryKeys, financialDataKeys } from './queryKeys'

describe('financialDataKeys', () => {
  it('cuelga las vistas del usuario y el usuario de la raíz (P0-3)', () => {
    expect(financialDataKeys.all).toEqual(['financial-data'])
    expect(financialDataKeys.user('user-1')).toEqual(['financial-data', 'user-1'])
    expect(financialDataKeys.dashboard('user-1')).toEqual(['financial-data', 'user-1', 'dashboard'])
    expect(financialDataKeys.movements('user-1')).toEqual(['financial-data', 'user-1', 'movements'])
  })

  it('invalida todas las vistas del usuario desde user()', () => {
    const userKey = financialDataKeys.user('user-1')

    expect(financialDataKeys.dashboard('user-1').slice(0, 2)).toEqual(userKey)
    expect(financialDataKeys.movements('user-1').slice(0, 2)).toEqual(userKey)
  })

  it('separa usuarios distintos', () => {
    expect(financialDataKeys.user('user-1')).not.toEqual(financialDataKeys.user('user-2'))
  })
})

describe('customCategoryKeys', () => {
  it('cuelga del usuario y de la raíz', () => {
    expect(customCategoryKeys.all).toEqual(['user-categories'])
    expect(customCategoryKeys.user('user-1')).toEqual(['user-categories', 'user-1'])
    expect(customCategoryKeys.user('user-1').slice(0, 1)).toEqual(customCategoryKeys.all)
  })
})
