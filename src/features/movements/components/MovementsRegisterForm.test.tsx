import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MovementsRegisterForm from './MovementsRegisterForm'
import { makeCategory } from '../../../test/factories/movements'

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  state: { isPending: false, error: null as Error | null },
}))

vi.mock('../hooks/useCreateMovement', () => ({
  useCreateMovement: () => ({
    mutate: mocks.mutate,
    isPending: mocks.state.isPending,
    error: mocks.state.error,
  }),
}))

const renderForm = (
  isIncome = true,
  categories: Parameters<typeof MovementsRegisterForm>[0]['categories'] = [],
) => render(<MovementsRegisterForm isIncome={isIncome} categories={categories} />)

const fillValidIncome = () => {
  fireEvent.change(screen.getByLabelText('Monto'), { target: { value: '100' } })
  fireEvent.change(screen.getByLabelText('Fecha'), { target: { value: '2026-12-12' } })
  fireEvent.change(screen.getByLabelText('Categoría'), { target: { value: 'salary' } })
  fireEvent.change(screen.getByLabelText('Método de Pago'), { target: { value: 'cash' } })
  fireEvent.change(screen.getByLabelText('Descripción'), { target: { value: 'Nómina' } })
}

describe('MovementsRegisterForm', () => {
  beforeEach(() => {
    mocks.mutate.mockReset()
    mocks.state.isPending = false
    mocks.state.error = null
  })

  it('muestra las categorías del tipo activo y las limpia al cambiar de tipo', async () => {
    const { rerender } = renderForm(true)

    const incomeSelect = screen.getByLabelText('Categoría')
    expect(within(incomeSelect).getByRole('option', { name: /Salario/ })).toBeInTheDocument()
    expect(within(incomeSelect).queryByRole('option', { name: /Alimentación/ })).toBeNull()

    fireEvent.change(incomeSelect, { target: { value: 'salary' } })
    expect(incomeSelect).toHaveValue('salary')

    rerender(<MovementsRegisterForm isIncome={false} categories={[]} />)

    await waitFor(() => expect(screen.getByLabelText('Categoría')).toHaveValue(''))
    const expenseSelect = screen.getByLabelText('Categoría')
    expect(within(expenseSelect).getByRole('option', { name: /Alimentación/ })).toBeInTheDocument()
    expect(within(expenseSelect).queryByRole('option', { name: /Salario/ })).toBeNull()
  })

  it('incluye las categorías custom activas con su emoji', () => {
    renderForm(false, [makeCategory()])

    expect(
      within(screen.getByLabelText('Categoría')).getByRole('option', { name: '🎬 Streaming' }),
    ).toBeInTheDocument()
  })

  it('valida los campos obligatorios sin llamar a la API', async () => {
    renderForm()

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar Movimiento' }))

    expect(await screen.findAllByRole('alert')).not.toHaveLength(0)
    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('envía el payload normalizado a la mutación', async () => {
    renderForm()
    fillValidIncome()

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar Movimiento' }))

    await waitFor(() => expect(mocks.mutate).toHaveBeenCalled())

    expect(mocks.mutate.mock.calls[0][0]).toEqual(
      expect.objectContaining({
        amount: 100,
        movementType: 'income',
        category: 'salary',
        paymentMethod: 'cash',
        movementDate: '2026-12-12',
        description: 'Nómina',
      }),
    )
  })

  it('resetea el formulario solo cuando la mutación tiene éxito (P2-1)', async () => {
    renderForm()
    fillValidIncome()

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar Movimiento' }))
    await waitFor(() => expect(mocks.mutate).toHaveBeenCalled())

    expect(screen.getByLabelText('Monto')).toHaveValue(100)

    const options = mocks.mutate.mock.calls[0][1] as { onSuccess: () => void }
    act(() => options.onSuccess())

    await waitFor(() => expect(screen.getByLabelText('Monto')).toHaveValue(null))
    expect(screen.getByLabelText('Categoría')).toHaveValue('')
    expect(screen.getByLabelText('Descripción')).toHaveValue('')
  })

  it('muestra el error de la mutación', () => {
    mocks.state.error = new Error('Fallo API')

    renderForm()

    expect(screen.getByRole('alert')).toHaveTextContent('Ocurrió un error: Fallo API')
  })

  it('previsualiza el comprobante y permite quitarlo', async () => {
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const { container } = renderForm()
    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement
    const file = new File(['contenido'], 'recibo.png', { type: 'image/png' })

    fireEvent.change(fileInput, { target: { files: [file] } })

    expect(await screen.findByAltText('Previsualización del comprobante')).toBeInTheDocument()
    expect(screen.getByText('recibo.png')).toBeInTheDocument()

    fireEvent.click(screen.getByTitle('Quitar archivo'))

    await waitFor(() =>
      expect(screen.queryByAltText('Previsualización del comprobante')).not.toBeInTheDocument(),
    )
    expect(revokeSpy).toHaveBeenCalled()
  })

  it('rechaza un comprobante con formato no permitido', async () => {
    const { container } = renderForm()
    fillValidIncome()
    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement
    const file = new File(['contenido'], 'recibo.gif', { type: 'image/gif' })

    fireEvent.change(fileInput, { target: { files: [file] } })
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar Movimiento' }))

    expect(
      await screen.findByText('Solo se aceptan formatos .png, .jpg o .webp'),
    ).toBeInTheDocument()
    expect(mocks.mutate).not.toHaveBeenCalled()
  })
})
