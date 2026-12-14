import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { HigherExpenses } from './HigherExpenses'

const baseProps = {
  selectedMonth: 'nomonthselected',
  selectedYear: '2026',
  categories: [],
}

describe('HigherExpenses', () => {
  it('pide seleccionar un año cuando no hay filtro', () => {
    render(<HigherExpenses {...baseProps} top5Data={[]} selectedYear="noYearSelected" />)

    expect(screen.getByText('Selecciona un año para ver los mayores gastos.')).toBeInTheDocument()
  })

  it('muestra un estado vacío si el periodo no tiene gastos', () => {
    render(<HigherExpenses {...baseProps} top5Data={[]} />)

    expect(
      screen.getByText('No hay gastos registrados en el periodo seleccionado.'),
    ).toBeInTheDocument()
  })

  it('describe los gastos que se mantienen igual', () => {
    render(
      <HigherExpenses
        {...baseProps}
        top5Data={[{ value: 'food', currentAmount: 100, previousAmount: 100 }]}
      />,
    )

    expect(screen.getByText(/se mantuvo/)).toBeInTheDocument()
  })
})
