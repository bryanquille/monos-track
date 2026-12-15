import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import RegisterForm from './RegisterForm'

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  state: { isPending: false },
}))

vi.mock('../hooks/useRegisterForm', () => ({
  useRegisterForm: () => ({
    mutate: mocks.mutate,
    isPending: mocks.state.isPending,
  }),
}))

const fillForm = () => {
  fireEvent.change(screen.getByLabelText('Nombre(s)'), { target: { value: 'Ana' } })
  fireEvent.change(screen.getByLabelText('Apellido(s)'), { target: { value: 'Gómez' } })
  fireEvent.change(screen.getByLabelText('Correo electrónico'), {
    target: { value: 'ana@email.com' },
  })
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'Segura123!' } })
  fireEvent.change(screen.getByLabelText('Confirmar contraseña'), {
    target: { value: 'Segura123!' },
  })
}

const acceptTerms = () => {
  fireEvent.click(screen.getByLabelText(/Acepto los Términos de Servicio/i))
}

const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Registrarse' }))

describe('RegisterForm', () => {
  beforeEach(() => {
    mocks.mutate.mockReset()
    mocks.state.isPending = false
  })

  it('valida los campos obligatorios', async () => {
    render(<RegisterForm />)

    submit()

    expect(await screen.findByText('El nombre es obligatorio')).toBeInTheDocument()
    expect(screen.getByText('El apellido es obligatorio')).toBeInTheDocument()
    expect(screen.getByText('El correo es obligatorio')).toBeInTheDocument()
    expect(screen.getByText('La contraseña debe tener al menos 8 caracteres')).toBeInTheDocument()
    expect(screen.getByText('Debes confirmar tu contraseña')).toBeInTheDocument()
    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('rechaza un correo inválido', async () => {
    render(<RegisterForm />)
    fillForm()
    acceptTerms()

    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'ana-email.com' },
    })
    submit()

    expect(await screen.findByText('Formato de correo inválido')).toBeInTheDocument()
    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('rechaza una contraseña débil', async () => {
    render(<RegisterForm />)
    fillForm()
    acceptTerms()

    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: '1234' } })
    submit()

    expect(
      await screen.findByText('La contraseña debe tener al menos 8 caracteres'),
    ).toBeInTheDocument()
    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('no envía sin aceptar los términos', async () => {
    render(<RegisterForm />)
    fillForm()

    submit()

    expect(await screen.findByText('Debes aceptar los térmimos y condiciones.')).toBeInTheDocument()
    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('valida que las contraseñas coincidan', async () => {
    render(<RegisterForm />)
    fillForm()
    acceptTerms()

    fireEvent.change(screen.getByLabelText('Confirmar contraseña'), {
      target: { value: 'Segura123?' },
    })
    submit()

    expect(await screen.findByText('Las contraseñas no coinciden')).toBeInTheDocument()
    expect(mocks.mutate).not.toHaveBeenCalled()
  })

  it('envía el payload y limpia el formulario solo en éxito (P2-1)', async () => {
    render(<RegisterForm />)
    fillForm()
    acceptTerms()

    submit()

    await waitFor(() => expect(mocks.mutate).toHaveBeenCalled())
    expect(mocks.mutate.mock.calls[0][0]).toEqual({
      firstName: 'Ana',
      lastName: 'Gómez',
      email: 'ana@email.com',
      password: 'Segura123!',
      confirmPassword: 'Segura123!',
      termsAndConditions: true,
    })

    expect(screen.getByLabelText('Nombre(s)')).toHaveValue('Ana')

    const options = mocks.mutate.mock.calls[0][1] as { onSuccess: () => void }
    options.onSuccess()

    await waitFor(() => expect(screen.getByLabelText('Nombre(s)')).toHaveValue(''))
    expect(screen.getByLabelText('Correo electrónico')).toHaveValue('')
  })

  it('muestra el loader mientras crea la cuenta', () => {
    mocks.state.isPending = true

    render(<RegisterForm />)

    expect(screen.getByText('Creando cuenta')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Registrarse' })).toBeNull()
  })
})
