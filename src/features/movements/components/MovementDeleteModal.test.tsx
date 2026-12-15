import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MovementDeleteModal from './MovementDeleteModal'
import { makeCategory, makeMovement } from '../../../test/factories/movements'

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  state: { isPending: false },
}))

vi.mock('../hooks/useDeleteMovement', () => ({
  useDeleteMovement: () => ({
    mutate: mocks.mutate,
    isPending: mocks.state.isPending,
  }),
}))

const renderModal = (overrides: Partial<Parameters<typeof MovementDeleteModal>[0]> = {}) => {
  const onClose = vi.fn()

  render(
    <MovementDeleteModal
      isOpen
      onClose={onClose}
      movement={makeMovement()}
      categories={[]}
      {...overrides}
    />,
  )

  return { onClose }
}

describe('MovementDeleteModal', () => {
  beforeEach(() => {
    mocks.mutate.mockReset()
    mocks.state.isPending = false
  })

  it('no renderiza nada si no hay movimiento seleccionado', () => {
    const { container } = render(
      <MovementDeleteModal isOpen onClose={vi.fn()} movement={undefined} categories={[]} />,
    )

    expect(container).toBeEmptyDOMElement()
  })

  it('muestra importe, tipo, categoría y fecha sin desplazamiento (P0-6)', () => {
    renderModal()

    expect(screen.getByText('$42.50')).toBeInTheDocument()
    expect(screen.getByText('Gasto')).toBeInTheDocument()
    expect(screen.getByText(/Categoría: 🍴 Alimentación/)).toBeInTheDocument()
    expect(screen.getByText(/Fecha: 12-Dic-2026/)).toBeInTheDocument()
  })

  it('resuelve categorías archivadas con su emoji y etiqueta', () => {
    renderModal({
      movement: makeMovement({ category: 'streaming' }),
      categories: [makeCategory({ archived_at: '2026-12-01T10:00:00.000Z' })],
    })

    expect(screen.getByText(/Categoría: 🎬 Streaming/)).toBeInTheDocument()
  })

  it('elimina con el id y el recibo del movimiento', () => {
    const { onClose } = renderModal({
      movement: makeMovement({ receipt_path: 'user-1/recibo.jpg' }),
    })

    fireEvent.click(screen.getByRole('button', { name: 'Sí, eliminar' }))

    expect(mocks.mutate).toHaveBeenCalledWith(
      { id: 'movement-1', receiptPath: 'user-1/recibo.jpg' },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    )

    const options = mocks.mutate.mock.calls[0][1] as { onSuccess: () => void }
    options.onSuccess()

    expect(onClose).toHaveBeenCalled()
  })

  it('mantiene el modal abierto y deshabilita acciones mientras elimina', () => {
    mocks.state.isPending = true
    const { onClose } = renderModal()

    expect(screen.getByRole('button', { name: 'Eliminando...' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
    expect(onClose).not.toHaveBeenCalled()
    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('cancela sin llamar a la API', () => {
    const { onClose } = renderModal()

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(onClose).toHaveBeenCalled()
    expect(mocks.mutate).not.toHaveBeenCalled()
  })
})
