import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import Modal from './Modal'

function TestModal({ onClose }: { onClose?: () => void }) {
  const [isOpen, setIsOpen] = useState(false)

  const handleClose = () => {
    setIsOpen(false)
    onClose?.()
  }

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Abrir modal
      </button>
      <Modal isOpen={isOpen} onClose={handleClose} labelledBy="test-modal-title">
        <h2 id="test-modal-title">Título del modal</h2>
        <button type="button" onClick={handleClose}>
          Cerrar desde dentro
        </button>
      </Modal>
    </>
  )
}

const getDialog = () => document.querySelector('dialog') as HTMLDialogElement

describe('Modal', () => {
  it('expone un diálogo accesible y bloquea el scroll al abrirse', () => {
    render(<TestModal />)

    fireEvent.click(screen.getByRole('button', { name: 'Abrir modal' }))

    expect(getDialog()).toHaveAttribute('open')
    expect(document.body.style.overflow).toBe('hidden')
  })

  it('cierra desde un botón interno y restaura el scroll', () => {
    render(<TestModal />)

    fireEvent.click(screen.getByRole('button', { name: 'Abrir modal' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar desde dentro' }))

    expect(getDialog()).not.toHaveAttribute('open')
    expect(document.body.style.overflow).toBe('')
  })

  it('se cierra con Escape (evento cancel)', () => {
    const onClose = vi.fn()
    render(<TestModal onClose={onClose} />)

    fireEvent.click(screen.getByRole('button', { name: 'Abrir modal' }))
    fireEvent(getDialog(), new Event('cancel', { bubbles: true }))

    expect(getDialog()).not.toHaveAttribute('open')
    expect(onClose).toHaveBeenCalled()
  })

  it('se cierra al hacer clic en el fondo', () => {
    render(<TestModal />)

    fireEvent.click(screen.getByRole('button', { name: 'Abrir modal' }))
    fireEvent.click(getDialog())

    expect(getDialog()).not.toHaveAttribute('open')
  })

  it('devuelve el foco al elemento que abrió el modal', () => {
    render(<TestModal />)
    const trigger = screen.getByRole('button', { name: 'Abrir modal' })

    trigger.focus()
    fireEvent.click(trigger)
    expect(getDialog()).toHaveAttribute('open')

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar desde dentro' }))

    expect(trigger).toHaveFocus()
  })
})
