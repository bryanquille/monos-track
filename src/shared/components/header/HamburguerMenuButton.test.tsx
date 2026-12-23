import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import HamburguerMenuButton from './HamburguerMenuButton'
import { useHambMenu } from '../../stores/hambMenuStore'

const createMatchMedia = (
  matches: boolean,
  handlers?: {
    onChange?: (event: MediaQueryListEvent) => void
  },
) =>
  vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn((type: string, listener: (event: MediaQueryListEvent) => void) => {
      if (type === 'change' && handlers) handlers.onChange = listener
    }),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))

describe('HamburguerMenuButton', () => {
  beforeEach(() => {
    useHambMenu.setState({ isHambMenuOpen: false })
  })

  afterEach(() => {
    document.body.classList.remove('no-scroll')
    vi.restoreAllMocks()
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

  it('cierra el menú al pasar al breakpoint de escritorio para liberar el scroll', () => {
    const handlers: { onChange?: (event: MediaQueryListEvent) => void } = {}
    vi.spyOn(window, 'matchMedia').mockImplementation(
      createMatchMedia(false, handlers) as unknown as typeof window.matchMedia,
    )

    render(<HamburguerMenuButton />)
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú de navegación' }))

    expect(useHambMenu.getState().isHambMenuOpen).toBe(true)
    expect(document.body).toHaveClass('no-scroll')

    act(() => {
      handlers.onChange?.({ matches: true } as MediaQueryListEvent)
    })

    expect(useHambMenu.getState().isHambMenuOpen).toBe(false)
    expect(document.body).not.toHaveClass('no-scroll')
  })

  it('no mantiene el menú abierto si ya está en escritorio', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      createMatchMedia(true) as unknown as typeof window.matchMedia,
    )

    render(<HamburguerMenuButton />)
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú de navegación' }))

    expect(useHambMenu.getState().isHambMenuOpen).toBe(false)
    expect(document.body).not.toHaveClass('no-scroll')
  })
})
