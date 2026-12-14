import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { ReactNode } from 'react'
import HomePage from './HomePage'

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/register">{children}</a>,
}))

describe('HomePage', () => {
  it('describe el análisis inmediato sin prometer realtime', () => {
    render(<HomePage />)

    expect(screen.getByRole('heading', { name: 'Análisis al Instante' })).toBeInTheDocument()
    expect(screen.getByText(/actualiza tus gráficos sin recargar la página/i)).toBeInTheDocument()
    expect(screen.queryByText(/tiempo real/i)).not.toBeInTheDocument()
  })

  it('no promete cifrado de grado militar ni extremo a extremo', () => {
    render(<HomePage />)

    expect(screen.getByText(/Cifrado en tránsito y en reposo/i)).toBeInTheDocument()
    expect(screen.queryByText(/grado militar/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/extremo a extremo/i)).not.toBeInTheDocument()
  })
})
