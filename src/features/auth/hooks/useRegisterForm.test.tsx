import { waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useRegisterForm } from './useRegisterForm'
import type { RegisterData } from '../schemas/registerSchema'
import { renderHookWithQueryClient } from '../../../test/utils/queryClient'

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  signUp: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  search: {} as { redirect?: string },
}))

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mocks.navigate,
  useSearch: () => mocks.search,
}))

vi.mock('../../../shared/lib/supabase', () => ({
  supabase: { auth: { signUp: mocks.signUp } },
}))

vi.mock('../../../shared/stores/toastStore', () => ({
  toast: { success: mocks.success, error: mocks.error },
}))

const formData: RegisterData = {
  firstName: 'Ana',
  lastName: 'Gómez',
  email: 'ana@email.com',
  password: 'Segura123!',
  confirmPassword: 'Segura123!',
  termsAndConditions: true,
}

const runMutation = (mutate: ReturnType<typeof useRegisterForm>['mutate'], data: RegisterData) =>
  new Promise<void>((resolve, reject) => {
    mutate(data, {
      onSuccess: () => resolve(),
      onError: (error) => reject(error),
    })
  })

describe('useRegisterForm', () => {
  beforeEach(() => {
    mocks.navigate.mockReset()
    mocks.signUp.mockReset()
    mocks.success.mockReset()
    mocks.error.mockReset()
    mocks.search = {}
  })

  it('registra con el nombre y apellido como metadata', async () => {
    mocks.signUp.mockResolvedValue({ error: null })
    const { result } = renderHookWithQueryClient(() => useRegisterForm())

    await runMutation(result.current.mutate, formData)

    expect(mocks.signUp).toHaveBeenCalledWith({
      email: 'ana@email.com',
      password: 'Segura123!',
      options: { data: { first_name: 'Ana', last_name: 'Gómez' } },
    })
  })

  it('avisa del registro y navega al login en éxito', async () => {
    mocks.signUp.mockResolvedValue({ error: null })
    const { result } = renderHookWithQueryClient(() => useRegisterForm())

    await runMutation(result.current.mutate, formData)

    expect(mocks.success).toHaveBeenCalledWith({
      title: 'Registro exitoso',
      description: 'Revisa tu correo para confirmar tu cuenta.',
    })
    expect(mocks.navigate).toHaveBeenCalledWith({
      to: '/login',
      search: {},
      replace: true,
    })
  })

  it('conserva el redirect al volver al login', async () => {
    mocks.search = { redirect: '/settings' }
    mocks.signUp.mockResolvedValue({ error: null })
    const { result } = renderHookWithQueryClient(() => useRegisterForm())

    await runMutation(result.current.mutate, formData)

    expect(mocks.navigate).toHaveBeenCalledWith({
      to: '/login',
      search: { redirect: '/settings' },
      replace: true,
    })
  })

  it('mapea el error y no navega', async () => {
    mocks.signUp.mockResolvedValue({ error: new Error('User already registered') })
    const { result } = renderHookWithQueryClient(() => useRegisterForm())

    await expect(runMutation(result.current.mutate, formData)).rejects.toThrow(
      'User already registered',
    )

    expect(mocks.navigate).not.toHaveBeenCalled()
    expect(mocks.success).not.toHaveBeenCalled()
    expect(mocks.error).toHaveBeenCalledWith({
      title: 'Error al registrar la cuenta',
      description: 'Ya existe una cuenta con este correo electrónico.',
    })
  })

  it('usa el mensaje genérico para errores desconocidos', async () => {
    mocks.signUp.mockRejectedValue(new Error('boom'))
    const { result } = renderHookWithQueryClient(() => useRegisterForm())

    await expect(runMutation(result.current.mutate, formData)).rejects.toThrow('boom')

    expect(mocks.error).toHaveBeenCalledWith({
      title: 'Error al registrar la cuenta',
      description: 'No se pudo crear la cuenta. Inténtalo de nuevo.',
    })
  })

  it('expone isPending mientras la petición está en curso', async () => {
    mocks.signUp.mockReturnValue(new Promise(() => {}))
    const { result } = renderHookWithQueryClient(() => useRegisterForm())

    result.current.mutate(formData)

    await waitFor(() => expect(result.current.isPending).toBe(true))
  })
})
