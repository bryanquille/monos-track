import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useTimeAgo } from './useTimeAgo'

const NOW = new Date('2026-12-15T12:00:00.000Z')

describe('useTimeAgo', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('devuelve cadena vacía sin fecha de actualización', () => {
    const { result } = renderHook(() => useTimeAgo(0))

    expect(result.current).toBe('')
  })

  it('devuelve el tiempo relativo de la fecha recibida', () => {
    const { result } = renderHook(() => useTimeAgo(NOW.getTime() - 5 * 60_000))

    expect(result.current).toBe('hace 5 min')
  })

  it('refresca el texto cada 30 segundos', () => {
    const { result } = renderHook(() => useTimeAgo(NOW.getTime() - 59_000))

    expect(result.current).toBe('hace un momento')

    act(() => {
      vi.advanceTimersByTime(30_000)
    })

    expect(result.current).toBe('hace 1 min')
  })
})
