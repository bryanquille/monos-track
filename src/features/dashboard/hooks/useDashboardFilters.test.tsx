import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDashboardFilters } from './useDashboardFilters'
import { makeFinancialData } from '../../../test/factories/dashboard'

const setSystemTime = (isoDate: string) => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(`${isoDate}T12:00:00.000Z`))
}

function FiltersProbe({ data }: { data: ReturnType<typeof makeFinancialData>[] }) {
  const { register, selectedYear, selectedMonth, availableYears, availableMonths } =
    useDashboardFilters({ financialData: data })

  return (
    <div>
      <select aria-label="Año" {...register('year')}>
        {availableYears.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>
      <select aria-label="Mes" {...register('month')}>
        {availableMonths.map((month) => (
          <option key={month} value={month}>
            {month}
          </option>
        ))}
      </select>
      <output data-testid="selected-year">{selectedYear}</output>
      <output data-testid="selected-month">{selectedMonth}</output>
      <output data-testid="available-years">{availableYears.join(',')}</output>
      <output data-testid="available-months">{availableMonths.join(',')}</output>
    </div>
  )
}

describe('useDashboardFilters', () => {
  beforeEach(() => {
    setSystemTime('2026-06-15')
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('arranca en el año y mes actuales', () => {
    const { result } = renderHook(() => useDashboardFilters({ financialData: [] }))

    expect(result.current.currentYear).toBe('2026')
    expect(result.current.currentMonth).toBe(6)
    expect(result.current.selectedYear).toBe('2026')
    expect(result.current.selectedMonth).toBe('junio')
  })

  it('lista los años de los datos sin duplicar el actual y añade la opción vacía', () => {
    const data = [
      makeFinancialData({ movement_date: '2024-03-01' }),
      makeFinancialData({ movement_date: '2026-03-01' }),
      makeFinancialData({ movement_date: '2026-04-01' }),
    ]

    const { result } = renderHook(() => useDashboardFilters({ financialData: data }))

    expect(result.current.availableYears).toEqual(['noYearSelected', '2024', '2026'])
  })

  it('limita los meses al actual cuando el año seleccionado es el actual', () => {
    const { result } = renderHook(() => useDashboardFilters({ financialData: [] }))

    expect(result.current.availableMonths).toEqual([
      'noMonthSelected',
      'Enero',
      'Febrero',
      'Marzo',
      'Abril',
      'Mayo',
      'Junio',
    ])
  })

  it('muestra todos los meses al cambiar a un año pasado', () => {
    render(<FiltersProbe data={[makeFinancialData({ movement_date: '2025-03-01' })]} />)

    expect(screen.getByTestId('selected-year')).toHaveTextContent('2026')

    fireEvent.change(screen.getByLabelText('Año'), { target: { value: '2025' } })

    act(() => {
      expect(screen.getByTestId('selected-year')).toHaveTextContent('2025')
    })
    expect(screen.getByTestId('available-months').textContent?.split(',')).toHaveLength(13)
  })
})
