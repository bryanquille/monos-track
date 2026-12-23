import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DeleteAccountModal from './DeleteAccountModal'

const mocks = vi.hoisted(() => ({
  mutateAsync: vi.fn(),
  success: vi.fn(),
  warning: vi.fn(),
  error: vi.fn(),
  state: { isPending: false },
}))

vi.mock('../hooks/useDeleteAccount', () => ({
  useDeleteAccount: () => ({
    mutateAsync: mocks.mutateAsync,
    isPending: mocks.state.isPending,
  }),
}))

vi.mock('../../../shared/stores/toastStore', () => ({
  toast: {
    success: mocks.success,
    warning: mocks.warning,
    error: mocks.error,
  },
}))

const email = 'ana@example.com'
const phrase = `ELIMINAR MI CUENTA ${email}`

const renderModal = (onClose = vi.fn()) => {
  render(<DeleteAccountModal email={email} onClose={onClose} />)
  return { onClose }
}

describe('DeleteAccountModal', () => {
  beforeEach(() => {
    mocks.mutateAsync.mockReset()
    mocks.error.mockReset()
    mocks.state.isPending = false
  })

  it('explica qué se elimina y muestra la frase exacta', () => {
    renderModal()

    expect(screen.getByRole('heading', { name: 'Eliminar cuenta' })).toBeInTheDocument()
    expect(screen.getByText('Todos tus movimientos.')).toBeInTheDocument()
    expect(screen.getByText('Todos los recibos guardados.')).toBeInTheDocument()
    expect(screen.getByText(phrase)).toBeInTheDocument()
  })

  it('solo habilita el borrado con la frase exacta', () => {
    renderModal()

    const submit = screen.getByRole('button', { name: 'Eliminar mi cuenta' })
    expect(submit).toBeDisabled()

    fireEvent.change(screen.getByLabelText('Frase de confirmación'), {
      target: { value: 'ELIMINAR MI CUENTA' },
    })
    expect(submit).toBeDisabled()

    fireEvent.change(screen.getByLabelText('Frase de confirmación'), {
      target: { value: `  ${phrase}  ` },
    })
    expect(submit).toBeEnabled()
  })

  it('envía la frase cuando coincide', async () => {
    mocks.mutateAsync.mockResolvedValue({ storageCleanup: true })
    renderModal()

    fireEvent.change(screen.getByLabelText('Frase de confirmación'), {
      target: { value: phrase },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar mi cuenta' }))

    await waitFor(() => expect(mocks.mutateAsync).toHaveBeenCalledWith(phrase))
  })

  it('muestra un toast y mantiene el modal si falla', async () => {
    mocks.mutateAsync.mockRejectedValue(new Error('No se pudo eliminar la cuenta'))
    const { onClose } = renderModal()

    fireEvent.change(screen.getByLabelText('Frase de confirmación'), {
      target: { value: phrase },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar mi cuenta' }))

    await waitFor(() =>
      expect(mocks.error).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'No se pudo eliminar la cuenta',
          description: 'No se pudo eliminar la cuenta',
        }),
      ),
    )
    expect(onClose).not.toHaveBeenCalled()
  })

  it('se puede cancelar con el botón o con la X', () => {
    const { onClose } = renderModal()

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('bloquea las acciones mientras elimina', () => {
    mocks.state.isPending = true
    renderModal()

    expect(screen.getByRole('button', { name: /Eliminando/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
  })
})
