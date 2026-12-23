import { render, screen } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { describe, expect, it } from 'vitest'
import DashboardFilters, { type FilterFormValues } from './DashboardFilters'

function FiltersHarness() {
  const { register } = useForm<FilterFormValues>({
    defaultValues: { year: '2026', month: 'noMonthSelected' },
  })

  return (
    <DashboardFilters
      register={register}
      availableYears={['noYearSelected', '2025', '2026']}
      availableMonths={['noMonthSelected', 'Junio']}
    />
  )
}

describe('DashboardFilters', () => {
  it('renderiza los filtros con selects temáticos y flecha decorativa', () => {
    const { container } = render(<FiltersHarness />)

    expect(screen.getByLabelText('Año')).toHaveClass('select-field')
    expect(screen.getByLabelText('Mes')).toHaveClass('select-field')
    expect(screen.getByRole('option', { name: 'Escoger un año' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Escoge un mes' })).toBeInTheDocument()

    const icons = container.querySelectorAll('svg')
    expect(icons).toHaveLength(2)
    icons.forEach((icon) => expect(icon).toHaveAttribute('aria-hidden', 'true'))
  })
})
