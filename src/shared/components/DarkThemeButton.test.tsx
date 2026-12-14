import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import DarkThemeButton from './DarkThemeButton'
import { useTheme } from '../stores/themeStore'

describe('DarkThemeButton', () => {
  beforeEach(() => {
    useTheme.setState({ isDark: false })
  })

  it('anuncia el tema actual y el estado pulsado', () => {
    render(<DarkThemeButton />)

    const button = screen.getByRole('button', { name: 'Cambiar a tema oscuro' })

    expect(button).toHaveAttribute('aria-pressed', 'false')
  })

  it('cambia a tema claro al pulsarse', () => {
    render(<DarkThemeButton />)

    fireEvent.click(screen.getByRole('button', { name: 'Cambiar a tema oscuro' }))

    expect(useTheme.getState().isDark).toBe(true)
    expect(screen.getByRole('button', { name: 'Cambiar a tema claro' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})
