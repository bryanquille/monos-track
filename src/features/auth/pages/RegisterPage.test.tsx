import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { ReactNode } from 'react'
import RegisterPage from './RegisterPage'

vi.mock('@tanstack/react-router', () => ({
  useSearch: () => ({}),
  Link: ({ children }: { children: ReactNode }) => <a href="/login">{children}</a>,
}))

vi.mock('../components/RegisterForm', () => ({
  default: () => <div>Formulario de registro</div>,
}))

describe('RegisterPage', () => {
  it('describe el análisis y el cifrado sin prometer realtime ni extremo a extremo', () => {
    render(<RegisterPage />)

    expect(screen.getByText(/Análisis claro y actualizado/i)).toBeInTheDocument()
    expect(screen.getByText(/se cifran en tránsito y en reposo/i)).toBeInTheDocument()
    expect(screen.queryByText(/tiempo real/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/extremo a extremo/i)).not.toBeInTheDocument()
  })
})
