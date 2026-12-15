import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getTimeAgo } from './getTimeAgo'

const NOW = new Date('2026-12-15T12:00:00.000Z')

describe('getTimeAgo', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('devuelve "hace un momento" para menos de un minuto', () => {
    expect(getTimeAgo(NOW.getTime() - 30_000)).toBe('hace un momento')
  })

  it('devuelve minutos', () => {
    expect(getTimeAgo(NOW.getTime() - 5 * 60_000)).toBe('hace 5 min')
  })

  it('devuelve horas', () => {
    expect(getTimeAgo(NOW.getTime() - 3 * 3_600_000)).toBe('hace 3 horas')
  })

  it('devuelve días', () => {
    expect(getTimeAgo(NOW.getTime() - 2 * 86_400_000)).toBe('hace 2 días')
  })

  it('devuelve meses y acepta Date', () => {
    expect(getTimeAgo(new Date(NOW.getTime() - 40 * 86_400_000))).toBe('hace 1 meses')
  })
})
