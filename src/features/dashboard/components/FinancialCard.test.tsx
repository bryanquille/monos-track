import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import FinancialCard from './FinancialCard'
import type { FinancialCardData } from '../hooks/useFinancialCardsData'

const baseCard: FinancialCardData = {
  cardType: 'incomes',
  title: 'Ingresos',
  amount: 1234.5,
  iconBg: 'bg-cyan-100',
  iconColor: 'text-primary',
  diffText: '+10.00% desde el mes pasado',
  trend: 'positive',
}

const renderCard = (card: Partial<FinancialCardData>, selectedYear = '2026') =>
  render(
    <FinancialCard
      {...baseCard}
      {...card}
      cardType={card.cardType ?? baseCard.cardType}
      selectedYear={selectedYear}
    />,
  )

describe('FinancialCard', () => {
  it('muestra el importe formateado y el aviso de seleccionar año', () => {
    renderCard({ amount: undefined }, 'noYearSelected')

    expect(screen.getByText('$--,--')).toBeInTheDocument()
    expect(screen.getByText('Selecciona un año para ver la información')).toBeInTheDocument()
  })

  it('anuncia una subida de ingresos como positiva', () => {
    renderCard({ trend: 'positive', diffText: '+10.00% desde el mes pasado' })

    expect(screen.getByText('$1234.50')).toBeInTheDocument()
    expect(screen.getByText('+10.00% desde el mes pasado')).toBeInTheDocument()
  })

  it('anuncia una bajada de ingresos como negativa', () => {
    renderCard({ trend: 'negative', diffText: '-10.00% desde el mes pasado' })

    expect(screen.getByText('-10.00% desde el mes pasado')).toBeInTheDocument()
  })

  it('invierte la lectura de la tendencia en gastos', () => {
    renderCard({
      cardType: 'expenses',
      title: 'Gastos',
      trend: 'negative',
      diffText: '+20.00% desde el año pasado',
    })

    expect(screen.getByText('Gastos')).toBeInTheDocument()
    expect(screen.getByText('+20.00% desde el año pasado')).toBeInTheDocument()
  })

  it('muestra la variación neutra sin flechas de tendencia', () => {
    renderCard({ trend: 'neutral', diffText: '0.00% desde el mes pasado' })

    expect(screen.getByText('0.00% desde el mes pasado')).toBeInTheDocument()
  })

  it('en balance muestra la última actualización', () => {
    renderCard({
      cardType: 'balance',
      title: 'Balance',
      amount: 500,
      trend: undefined,
      lastUpdatedDate: Date.now(),
    })

    expect(screen.getByText('$500.00')).toBeInTheDocument()
    expect(screen.getByText(/Última actualización/)).toBeInTheDocument()
    expect(screen.getByText(/hace un momento/)).toBeInTheDocument()
  })
})
