import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useTheme } from '../../../shared/stores/themeStore'
import ThemePreference from './ThemePreference'

describe('ThemePreference', () => {
  beforeEach(() => {
    useTheme.setState({ isDark: false })
  })

  it('marca el tema activo y cambia a oscuro', () => {
    render(<ThemePreference />)

    expect(screen.getByRole('group', { name: 'Tema de la aplicación' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Claro' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Oscuro' })).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(screen.getByRole('button', { name: 'Oscuro' }))

    expect(useTheme.getState().isDark).toBe(true)
    expect(screen.getByRole('button', { name: 'Oscuro' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Claro' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('refleja el tema oscuro ya guardado', () => {
    useTheme.setState({ isDark: true })
    render(<ThemePreference />)

    expect(screen.getByRole('button', { name: 'Oscuro' })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: 'Claro' }))
    expect(useTheme.getState().isDark).toBe(false)
  })
})
