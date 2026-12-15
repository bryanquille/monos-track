import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import LoginForm from './LoginForm'

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  state: { isPending: false },
}))

vi.mock('../hooks/useLoginForm', () => ({
  useLoginForm: () => ({
    mutate: mocks.mutate,
    isPending: mocks.state.isPending,
  }),
}))

const fillForm = () => {
  fireEvent.change(screen.getByLabelText('Correo electrónico'), {
    target: { value: 'ana@email.com' },
  })
  fireEvent.change(screen.getByLabelText('Contraseña'), {
    target: { value: 'Segura123!' },
  })
}

describe('LoginForm', () => {
  beforeEach(() => {
    mocks.mutate.mockReset()
    mocks.state.isPending = false
  })

  it('valida los campos obligatorios', async () => {
    render(<LoginForm />)

    fireEvent.click(screen.getByRole('button', { name: /Iniciar sesión/ }))

    expect(await screen.findByText('El correo electrónico es requerido')).toBeInTheDocument()
    expect(screen.getByText('La contraseña es requerida')).toBeInTheDocument()
    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('envía las credenciales y limpia el formulario solo en éxito (P2-1)', async () => {
    render(<LoginForm />)
    fillForm()

    fireEvent.click(screen.getByRole('button', { name: /Iniciar sesión/ }))

    await waitFor(() => expect(mocks.mutate).toHaveBeenCalled())
    expect(mocks.mutate.mock.calls[0][0]).toEqual({
      email: 'ana@email.com',
      password: 'Segura123!',
    })

    expect(screen.getByLabelText('Correo electrónico')).toHaveValue('ana@email.com')

    const options = mocks.mutate.mock.calls[0][1] as { onSuccess: () => void }
    options.onSuccess()

    await waitFor(() => expect(screen.getByLabelText('Correo electrónico')).toHaveValue(''))
    expect(screen.getByLabelText('Contraseña')).toHaveValue('')
  })

  it('muestra el loader mientras inicia sesión', () => {
    mocks.state.isPending = true

    render(<LoginForm />)

    expect(screen.getByText('Iniciando sesión')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Iniciar sesión/ })).toBeNull()
  })

  it('alterna la visibilidad de la contraseña', () => {
    const { container } = render(<LoginForm />)
    const password = screen.getByLabelText('Contraseña')
    const toggle = container.querySelector('button[type="button"]') as HTMLButtonElement

    expect(password).toHaveAttribute('type', 'password')

    fireEvent.click(toggle)

    expect(password).toHaveAttribute('type', 'text')

    fireEvent.click(toggle)

    expect(password).toHaveAttribute('type', 'password')
  })
})
