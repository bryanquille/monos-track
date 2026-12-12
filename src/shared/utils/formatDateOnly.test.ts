import { describe, expect, it } from 'vitest'
import { formatDateOnly } from './formatDateOnly'

describe('formatDateOnly', () => {
  it('formatea una fecha ISO sin desplazarla por zona horaria', () => {
    expect(formatDateOnly('2026-12-12')).toBe('12-Dic-2026')
  })

  it('ignora la parte de hora cuando existe', () => {
    expect(formatDateOnly('2026-01-05T23:30:00.000Z')).toBe('05-Ene-2026')
  })

  it('devuelve el valor original si la fecha no es válida', () => {
    expect(formatDateOnly('no-es-una-fecha')).toBe('no-es-una-fecha')
  })

  it('devuelve el valor original si el mes está fuera de rango', () => {
    expect(formatDateOnly('2026-13-01')).toBe('2026-13-01')
  })
})
