import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DoughnutChart } from './DoughnutChart'

const baseProps = {
  labels: [],
  values: [],
  colors: [],
  border: [],
}

describe('DoughnutChart', () => {
  it('pide seleccionar un año cuando no hay filtro', () => {
    render(<DoughnutChart {...baseProps} selectedYear="noYearSelected" />)

    expect(
      screen.getByText('Selecciona un año para ver los gastos por categoría'),
    ).toBeInTheDocument()
  })

  it('muestra un estado vacío si el periodo no tiene gastos', () => {
    render(<DoughnutChart {...baseProps} selectedYear="2026" />)

    expect(
      screen.getByText('No hay gastos registrados en el periodo seleccionado.'),
    ).toBeInTheDocument()
  })
})
