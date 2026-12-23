import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MovementEditModal from './MovementEditModal'
import { makeCategory, makeMovement } from '../../../test/factories/movements'

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  warning: vi.fn(),
  state: { isPending: false },
}))

vi.mock('../hooks/useUpdateMovement', () => ({
  useUpdateMovement: () => ({
    mutate: mocks.mutate,
    isPending: mocks.state.isPending,
  }),
}))

vi.mock('../../../shared/stores/toastStore', () => ({
  toast: {
    warning: mocks.warning,
    success: vi.fn(),
    error: vi.fn(),
  },
}))

const renderModal = (overrides: Partial<Parameters<typeof MovementEditModal>[0]> = {}) => {
  const onClose = vi.fn()

  render(
    <MovementEditModal
      isOpen
      onClose={onClose}
      movement={makeMovement()}
      categories={[]}
      isCategoriesLoading={false}
      isCategoriesError={false}
      {...overrides}
    />,
  )

  return { onClose }
}

describe('MovementEditModal', () => {
  beforeEach(() => {
    mocks.mutate.mockReset()
    mocks.warning.mockReset()
    mocks.state.isPending = false
  })

  it('precarga los valores del movimiento', () => {
    renderModal()

    expect(screen.getByLabelText('Monto')).toHaveValue(42.5)
    expect(screen.getByLabelText('Tipo de movimiento')).toHaveValue('expense')
    expect(screen.getByLabelText('Categoría')).toHaveValue('food')
    expect(screen.getByLabelText('Fecha de movimiento')).toHaveValue('2026-12-12')
    expect(screen.getByLabelText('Método de pago')).toHaveValue('cash')
    expect(screen.getByLabelText('Descripción')).toHaveValue('Almuerzo')
  })

  it('recalcula las categorías al cambiar el tipo y limpia la inválida (P1-11)', async () => {
    renderModal()

    fireEvent.change(screen.getByLabelText('Tipo de movimiento'), {
      target: { value: 'income' },
    })

    await waitFor(() => expect(screen.getByLabelText('Categoría')).toHaveValue(''))

    const categorySelect = screen.getByLabelText('Categoría')
    expect(within(categorySelect).getByRole('option', { name: /Salario/ })).toBeInTheDocument()
    expect(within(categorySelect).queryByRole('option', { name: /Alimentación/ })).toBeNull()
  })

  it('conserva la categoría actual aunque esté archivada', () => {
    renderModal({
      movement: makeMovement({ category: 'streaming' }),
      categories: [makeCategory({ archived_at: '2026-12-01T10:00:00.000Z' })],
    })

    expect(screen.getByLabelText('Categoría')).toHaveValue('streaming')
    expect(
      within(screen.getByLabelText('Categoría')).getByRole('option', { name: /Streaming/ }),
    ).toBeInTheDocument()
  })

  it('mantiene un fallback visible si la categoría ya no está en la lista', () => {
    renderModal({ movement: makeMovement({ category: 'categoria-eliminada' }) })

    expect(screen.getByLabelText('Categoría')).toHaveValue('categoria-eliminada')
    expect(
      within(screen.getByLabelText('Categoría')).getByRole('option', {
        name: 'categoria-eliminada',
      }),
    ).toBeInTheDocument()
  })

  it('avisa y cierra sin mutar si no hay cambios', async () => {
    const { onClose } = renderModal()

    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    await waitFor(() =>
      expect(mocks.warning).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'No se detectaron cambios.' }),
      ),
    )
    expect(onClose).toHaveBeenCalled()
    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('envía el movimiento con id y recibo anterior, y cierra solo al éxito', async () => {
    const { onClose } = renderModal({
      movement: makeMovement({ receipt_path: 'user-1/viejo.jpg' }),
    })

    fireEvent.change(screen.getByLabelText('Monto'), { target: { value: '99' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    await waitFor(() => expect(mocks.mutate).toHaveBeenCalled())

    const [variables, options] = mocks.mutate.mock.calls[0] as [
      { id: string; oldReceiptPath: string | null; data: Record<string, unknown> },
      { onSuccess: () => void },
    ]
    expect(variables.id).toBe('movement-1')
    expect(variables.oldReceiptPath).toBe('user-1/viejo.jpg')
    expect(variables.data).toEqual(
      expect.objectContaining({
        amount: 99,
        category: 'food',
        movementType: 'expense',
        movementDate: '2026-12-12',
        paymentMethod: 'cash',
      }),
    )

    options.onSuccess()

    expect(onClose).toHaveBeenCalled()
  })

  it('no cierra si la mutación falla (P1-12)', async () => {
    const { onClose } = renderModal()

    fireEvent.change(screen.getByLabelText('Monto'), { target: { value: '55' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    await waitFor(() => expect(mocks.mutate).toHaveBeenCalled())
    expect(onClose).not.toHaveBeenCalled()
  })

  it('valida antes de enviar y usa IDs de campo únicos (P1-13)', async () => {
    renderModal()

    const amount = screen.getByLabelText('Monto')
    const date = screen.getByLabelText('Fecha de movimiento')
    expect(amount.id).not.toBe('amount')
    expect(date.id).not.toBe('movementDate')
    expect(amount.id).not.toBe(date.id)

    fireEvent.change(amount, { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findAllByRole('alert')).not.toHaveLength(0)
    expect(mocks.mutate).not.toHaveBeenCalled()
  })
})
