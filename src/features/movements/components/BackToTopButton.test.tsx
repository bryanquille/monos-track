import { fireEvent, render, screen } from '@testing-library/react'
import { useRef } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import BackToTopButton, { BACK_TO_TOP_SCROLL_THRESHOLD } from './BackToTopButton'

const setScrollY = (value: number) => {
  Object.defineProperty(window, 'scrollY', { configurable: true, value })
}

const setup = (initialListTop = -10) => {
  const state = { listTop: initialListTop }

  function Harness() {
    const listSectionRef = useRef<HTMLElement | null>(null)
    const focusTargetRef = useRef<HTMLHeadingElement | null>(null)

    const attachListSection = (node: HTMLElement | null) => {
      listSectionRef.current = node
      if (node) {
        node.getBoundingClientRect = () => ({ top: state.listTop }) as DOMRect
      }
    }

    return (
      <>
        <h1 ref={focusTargetRef} tabIndex={-1}>
          Registrar Movimiento
        </h1>
        <section ref={attachListSection} aria-label="Lista de registros" />
        <BackToTopButton listSectionRef={listSectionRef} focusTargetRef={focusTargetRef} />
      </>
    )
  }

  return { state, ...render(<Harness />) }
}

describe('BackToTopButton', () => {
  beforeEach(() => {
    setScrollY(0)
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  })

  afterEach(() => {
    setScrollY(0)
    vi.restoreAllMocks()
  })

  it('no se muestra al inicio', () => {
    setup(-20)

    expect(screen.queryByRole('button', { name: 'Volver arriba' })).not.toBeInTheDocument()
  })

  it('no se muestra mientras el usuario sigue en el formulario aunque haya scroll', () => {
    setScrollY(BACK_TO_TOP_SCROLL_THRESHOLD + 100)
    setup(20)

    expect(screen.queryByRole('button', { name: 'Volver arriba' })).not.toBeInTheDocument()
  })

  it('no se muestra si el scroll no supera el umbral aunque la lista ya haya pasado', () => {
    setScrollY(BACK_TO_TOP_SCROLL_THRESHOLD)
    setup(-40)

    expect(screen.queryByRole('button', { name: 'Volver arriba' })).not.toBeInTheDocument()
  })

  it('aparece al superar el umbral de scroll dentro de la lista', () => {
    setScrollY(BACK_TO_TOP_SCROLL_THRESHOLD + 1)
    setup(-1)

    const button = screen.getByRole('button', { name: 'Volver arriba' })

    expect(button).toHaveAttribute('title', 'Volver arriba')
    expect(button).toHaveClass(
      'fixed',
      'right-[max(1rem,env(safe-area-inset-right))]',
      'bottom-[max(1rem,env(safe-area-inset-bottom))]',
      'z-30',
      'h-11',
      'w-11',
    )
  })

  it('reacciona a scroll y resize sin permanecer visible al volver arriba', () => {
    const { state } = setup(-20)

    setScrollY(800)
    fireEvent.scroll(window)
    expect(screen.getByRole('button', { name: 'Volver arriba' })).toBeInTheDocument()

    state.listTop = 30
    fireEvent(window, new Event('resize'))
    expect(screen.queryByRole('button', { name: 'Volver arriba' })).not.toBeInTheDocument()

    state.listTop = -50
    fireEvent.scroll(window)
    expect(screen.getByRole('button', { name: 'Volver arriba' })).toBeInTheDocument()

    setScrollY(200)
    fireEvent.scroll(window)
    expect(screen.queryByRole('button', { name: 'Volver arriba' })).not.toBeInTheDocument()
  })

  it('vuelve arriba con scroll suave y enfoca el título sin mover el scroll', () => {
    setScrollY(900)
    setup(-80)
    const heading = screen.getByRole('heading', { level: 1, name: 'Registrar Movimiento' })
    const focusSpy = vi.spyOn(heading, 'focus')

    fireEvent.click(screen.getByRole('button', { name: 'Volver arriba' }))

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
    expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true })
    expect(heading).toHaveFocus()
  })

  it('respeta prefers-reduced-motion usando scroll instantáneo', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList)
    setScrollY(900)
    setup(-80)

    fireEvent.click(screen.getByRole('button', { name: 'Volver arriba' }))

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' })
  })
})
