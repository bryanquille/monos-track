import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SecuritySection from './SecuritySection'

const mocks = vi.hoisted(() => {
  class CurrentPasswordError extends Error {
    constructor() {
      super('Contraseña actual incorrecta')
      this.name = 'CurrentPasswordError'
    }
  }

  return {
    CurrentPasswordError,
    changePassword: vi.fn(),
    success: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  }
})

vi.mock('../api/settings.api', () => ({
  CurrentPasswordError: mocks.CurrentPasswordError,
}))

vi.mock('../hooks/useChangePassword', () => ({
  useChangePassword: () => ({
    mutateAsync: mocks.changePassword,
    isPending: false,
  }),
}))

vi.mock('../../../shared/stores/toastStore', () => ({
  toast: {
    success: mocks.success,
    warning: mocks.warning,
    error: mocks.error,
  },
}))

const fillForm = ({
  current = 'Actual1!',
  next = 'NuevaClave1!',
  confirm = 'NuevaClave1!',
}: { current?: string; next?: string; confirm?: string } = {}) => {
  fireEvent.change(screen.getByLabelText('Contraseña actual'), { target: { value: current } })
  fireEvent.change(screen.getByLabelText('Nueva contraseña'), { target: { value: next } })
  fireEvent.change(screen.getByLabelText('Confirmar nueva contraseña'), {
    target: { value: confirm },
  })
}

describe('SecuritySection', () => {
  beforeEach(() => {
    mocks.changePassword.mockReset()
    mocks.success.mockReset()
    mocks.warning.mockReset()
    mocks.error.mockReset()
  })

  it('permite mostrar y ocultar cada contraseña', () => {
    render(<SecuritySection />)

    const current = screen.getByLabelText('Contraseña actual')
    expect(current).toHaveAttribute('type', 'password')

    fireEvent.click(screen.getByRole('button', { name: 'Mostrar contraseña actual' }))
    expect(current).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: 'Ocultar contraseña actual' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Ocultar contraseña actual' }))
    expect(current).toHaveAttribute('type', 'password')
  })

  it('muestra los requisitos al enfocar la nueva contraseña sin sobrescribir su superficie', () => {
    render(<SecuritySection />)

    fireEvent.focus(screen.getByLabelText('Nueva contraseña'))

    const strength = screen.getByRole('article')
    expect(strength).toHaveClass(
      'static',
      'mt-2',
      'border-secondary-light/15',
      'bg-white',
      'dark:border-neutral-light/20',
      'dark:bg-primary-dark',
    )
    expect(screen.getByText('Requisitos y seguridad de la contraseña:')).toBeInTheDocument()
  })

  it('valida que la nueva contraseña sea segura y coincida', async () => {
    render(<SecuritySection />)

    fillForm({ next: 'contrasena', confirm: 'distinta' })
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))

    expect(await screen.findByText('Las contraseñas no coinciden')).toBeInTheDocument()
    expect(
      screen.getByText(
        'La contraseña debe incluir al menos una mayúscula, un número y un carácter especial',
      ),
    ).toBeInTheDocument()
    expect(mocks.changePassword).not.toHaveBeenCalled()
  })

  it('cambia la contraseña y avisa de que cerró otras sesiones', async () => {
    mocks.changePassword.mockResolvedValue({ otherSessionsClosed: true })
    render(<SecuritySection />)

    fillForm()
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))

    await waitFor(() =>
      expect(mocks.changePassword).toHaveBeenCalledWith({
        currentPassword: 'Actual1!',
        newPassword: 'NuevaClave1!',
      }),
    )
    expect(mocks.success).toHaveBeenCalledWith(
      expect.objectContaining({ description: 'También cerramos tus otras sesiones activas.' }),
    )
  })

  it('avisa cuando no pudo cerrar las otras sesiones', async () => {
    mocks.changePassword.mockResolvedValue({ otherSessionsClosed: false })
    render(<SecuritySection />)

    fillForm()
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))

    await waitFor(() =>
      expect(mocks.warning).toHaveBeenCalledWith(
        expect.objectContaining({
          description: 'No pudimos cerrar tus otras sesiones activas. Ciérralas manualmente.',
        }),
      ),
    )
  })

  it('marca la contraseña actual como incorrecta sin mostrar toast genérico', async () => {
    mocks.changePassword.mockRejectedValue(new mocks.CurrentPasswordError())
    render(<SecuritySection />)

    fillForm()
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))

    expect(await screen.findByText('La contraseña actual es incorrecta')).toBeInTheDocument()
    expect(mocks.error).not.toHaveBeenCalled()
  })
})
