import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import HamburguerMenuButton from './HamburguerMenuButton'
import { useHambMenu } from '../../stores/hambMenuStore'

describe('HamburguerMenuButton', () => {
  beforeEach(() => {
    useHambMenu.setState({ isHambMenuOpen: false })
  })

  afterEach(() => {
    document.body.classList.remove('no-scroll')
  })

  it('expone el estado cerrado y controla la navegación', () => {
    render(<HamburguerMenuButton />)

    const button = screen.getByRole('button', { name: 'Abrir menú de navegación' })

    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveAttribute('aria-controls', 'main-navigation')
  })

  it('abre y cierra el menú con el botón', () => {
    render(<HamburguerMenuButton />)
    const button = screen.getByRole('button', { name: 'Abrir menú de navegación' })

    fireEvent.click(button)

    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveAccessibleName('Cerrar menú de navegación')
    expect(document.body).toHaveClass('no-scroll')

    fireEvent.click(button)

    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(document.body).not.toHaveClass('no-scroll')
  })

  it('cierra el menú con Escape', () => {
    render(<HamburguerMenuButton />)

    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú de navegación' }))
    fireEvent.keyDown(document, { key: 'Escape' })

    expect(useHambMenu.getState().isHambMenuOpen).toBe(false)
    expect(document.body).not.toHaveClass('no-scroll')
  })
})
