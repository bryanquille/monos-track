import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MovementDetailsModal from './MovementDetailsModal'
import { makeMovement } from '../../../test/factories/movements'

const mocks = vi.hoisted(() => ({
  useSignedReceiptUrl: vi.fn(),
}))

vi.mock('../hooks/useSignedReceiptUrl', () => ({
  useSignedReceiptUrl: mocks.useSignedReceiptUrl,
}))

const renderModal = (overrides: Partial<Parameters<typeof MovementDetailsModal>[0]> = {}) => {
  const handleCloseModal = vi.fn()

  render(
    <MovementDetailsModal
      isOpen
      movement={makeMovement()}
      categories={[]}
      handleCloseModal={handleCloseModal}
      {...overrides}
    />,
  )

  return { handleCloseModal }
}

describe('MovementDetailsModal', () => {
  beforeEach(() => {
    mocks.useSignedReceiptUrl.mockReset()
    mocks.useSignedReceiptUrl.mockReturnValue({ receiptUrl: null, isLoadingImage: false })
  })

  it('avisa cuando el movimiento no tiene recibo y no pide URL', () => {
    renderModal()

    expect(mocks.useSignedReceiptUrl).toHaveBeenCalledWith({
      receiptPath: null,
      isOpen: true,
    })
    expect(screen.getByText('No hay recibo adjunto para este movimiento.')).toBeInTheDocument()
  })

  it('muestra el recibo cuando la URL firmada está disponible', () => {
    mocks.useSignedReceiptUrl.mockReturnValue({
      receiptUrl: 'https://firmada/recibo.jpg',
      isLoadingImage: false,
    })

    renderModal({ movement: makeMovement({ receipt_path: 'user-1/recibo.jpg' }) })

    const image = screen.getByRole('img', { name: 'Recibo bancario seguro' })
    expect(image).toHaveAttribute('src', 'https://firmada/recibo.jpg')
  })

  it('muestra el estado de carga mientras firma el recibo', () => {
    mocks.useSignedReceiptUrl.mockReturnValue({ receiptUrl: null, isLoadingImage: true })

    renderModal({ movement: makeMovement({ receipt_path: 'user-1/recibo.jpg' }) })

    expect(screen.getByText('Cargando archivo...')).toBeInTheDocument()
  })

  it('avisa si no se pudo cargar el recibo', () => {
    renderModal({ movement: makeMovement({ receipt_path: 'user-1/recibo.jpg' }) })

    expect(screen.getByText('No se pudo cargar el recibo.')).toBeInTheDocument()
  })

  it('muestra importe, categoría, método de pago y descripción con fallback', () => {
    renderModal({
      movement: makeMovement({
        amount: 12.345,
        category: 'food',
        description: '   ',
        payment_method: 'cash',
      }),
    })

    expect(screen.getByText('$12.35')).toBeInTheDocument()
    expect(screen.getByText('🍴 Alimentación')).toBeInTheDocument()
    expect(screen.getByText('Efectivo')).toBeInTheDocument()
    expect(screen.getByText('Sin descripción')).toBeInTheDocument()
  })

  it('muestra la fecha de creación en local y cierra con el botón', () => {
    const createdAt = new Date(2026, 11, 12, 12).toISOString()
    const { handleCloseModal } = renderModal({
      movement: makeMovement({ created_at: createdAt }),
    })

    expect(screen.getByText('12')).toBeInTheDocument()
    expect(screen.getByText('Diciembre')).toBeInTheDocument()
    expect(screen.getByText('2026')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar detalle del movimiento' }))

    expect(handleCloseModal).toHaveBeenCalled()
  })
})
