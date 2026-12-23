import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearToasts, toast } from '../../stores/toastStore'
import Toaster from './Toaster'

describe('Toaster', () => {
  beforeEach(() => {
    clearToasts()
  })

  afterEach(() => {
    clearToasts()
    vi.useRealTimers()
  })

  it('muestra título y descripción con el rol accesible según la variante', () => {
    render(<Toaster />)

    act(() => {
      toast.success({ title: 'Guardado', description: 'Todo listo.' })
      toast.warning({ title: 'Atención', description: 'Revisa tu sesión.' })
      toast.error({ title: 'Error', description: 'No se pudo guardar.' })
    })

    expect(screen.getAllByRole('status')).toHaveLength(2)
    expect(screen.getByRole('alert')).toHaveTextContent('ErrorNo se pudo guardar.')
    expect(screen.getByText('Guardado')).toBeInTheDocument()
    expect(screen.getByText('Todo listo.')).toBeInTheDocument()
    expect(screen.getByText('Atención')).toBeInTheDocument()
  })

  it('se cierra al pulsar el botón de cerrar', () => {
    render(<Toaster />)

    act(() => {
      toast.success({ title: 'Guardado' })
    })
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar notificación: Guardado' }))

    expect(screen.queryByText('Guardado')).not.toBeInTheDocument()
  })

  it('se autocierra al terminar su duración', () => {
    vi.useFakeTimers()
    render(<Toaster />)

    act(() => {
      toast.success({ title: 'Temporal', duration: 2000 })
    })
    act(() => {
      vi.advanceTimersByTime(1999)
    })
    expect(screen.getByText('Temporal')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(screen.queryByText('Temporal')).not.toBeInTheDocument()
  })

  it('pausa el autocierre con el ratón y lo reanuda con el tiempo restante', () => {
    vi.useFakeTimers()
    render(<Toaster />)

    act(() => {
      toast.success({ title: 'Temporal', duration: 2000 })
    })
    const item = screen.getByRole('status')

    act(() => {
      vi.advanceTimersByTime(1200)
    })
    fireEvent.mouseEnter(item)
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(screen.getByText('Temporal')).toBeInTheDocument()

    fireEvent.mouseLeave(item)
    act(() => {
      vi.advanceTimersByTime(799)
    })
    expect(screen.getByText('Temporal')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(screen.queryByText('Temporal')).not.toBeInTheDocument()
  })

  it('pausa el autocierre mientras el foco está dentro del toast', () => {
    vi.useFakeTimers()
    render(<Toaster />)

    act(() => {
      toast.success({ title: 'Temporal', duration: 2000 })
    })
    const closeButton = screen.getByRole('button', { name: 'Cerrar notificación: Temporal' })

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    fireEvent.focus(closeButton)
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(screen.getByText('Temporal')).toBeInTheDocument()

    fireEvent.blur(closeButton, { relatedTarget: document.body })
    act(() => {
      vi.advanceTimersByTime(999)
    })
    expect(screen.getByText('Temporal')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(screen.queryByText('Temporal')).not.toBeInTheDocument()
  })

  it('usa una capa superior al header y al menú móvil', () => {
    render(<Toaster />)

    const container = document.body.querySelector('.pointer-events-none.fixed.inset-x-0')
    expect(container).toHaveClass('z-[60]')
    expect(container).not.toHaveClass('z-50')
  })

  it('limita la pila visible a cuatro toasts', () => {
    render(<Toaster />)

    act(() => {
      for (let index = 1; index <= 5; index += 1) {
        toast.success({ title: `Aviso ${index}` })
      }
    })

    expect(screen.queryByText('Aviso 1')).not.toBeInTheDocument()
    expect(screen.getByText('Aviso 5')).toBeInTheDocument()
    expect(screen.getAllByRole('status')).toHaveLength(4)
  })
})
