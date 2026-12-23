import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { ReactNode } from 'react'
import LoginPage from './LoginPage'

vi.mock('@tanstack/react-router', () => ({
  useSearch: () => ({}),
  Link: ({ children }: { children: ReactNode }) => <a href="/register">{children}</a>,
}))

vi.mock('../components/LoginForm', () => ({
  default: () => <div>Formulario de inicio de sesión</div>,
}))

describe('LoginPage', () => {
  it('usa altura dinámica para poder hacer scroll en pantallas bajas', () => {
    const { container } = render(<LoginPage />)
    const section = container.querySelector('section')

    expect(section).toHaveClass('min-h-dvh')
    expect(section).not.toHaveClass('h-screen')
    expect(screen.getByText('Formulario de inicio de sesión')).toBeInTheDocument()
  })
})
