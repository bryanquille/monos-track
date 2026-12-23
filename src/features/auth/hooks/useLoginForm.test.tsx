import { waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useLoginForm } from './useLoginForm'
import type { LoginData } from '../schemas/loginSchema'
import { renderHookWithQueryClient } from '../../../test/utils/queryClient'

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  signInWithPassword: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  search: {} as { redirect?: string },
}))

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mocks.navigate,
  useSearch: () => mocks.search,
}))

vi.mock('../../../shared/lib/supabase', () => ({
  supabase: { auth: { signInWithPassword: mocks.signInWithPassword } },
}))

vi.mock('../../../shared/stores/toastStore', () => ({
  toast: { success: mocks.success, error: mocks.error },
}))

const credentials: LoginData = {
  email: 'ana@email.com',
  password: 'Segura123!',
}

const runMutation = (mutate: ReturnType<typeof useLoginForm>['mutate'], data: LoginData) =>
  new Promise<void>((resolve, reject) => {
    mutate(data, {
      onSuccess: () => resolve(),
      onError: (error) => reject(error),
    })
  })

describe('useLoginForm', () => {
  beforeEach(() => {
    mocks.navigate.mockReset()
    mocks.signInWithPassword.mockReset()
    mocks.success.mockReset()
    mocks.error.mockReset()
    mocks.search = {}
  })

  it('inicia sesión y navega al dashboard con replace', async () => {
    mocks.signInWithPassword.mockResolvedValue({ error: null })
    const { result } = renderHookWithQueryClient(() => useLoginForm())

    await runMutation(result.current.mutate, credentials)

    expect(mocks.signInWithPassword).toHaveBeenCalledWith({
      email: 'ana@email.com',
      password: 'Segura123!',
    })
    expect(mocks.navigate).toHaveBeenCalledWith({ href: '/dashboard', replace: true })
  })

  it('respeta el redirect solicitado (P2-13)', async () => {
    mocks.search = { redirect: '/movements' }
    mocks.signInWithPassword.mockResolvedValue({ error: null })
    const { result } = renderHookWithQueryClient(() => useLoginForm())

    await runMutation(result.current.mutate, credentials)

    expect(mocks.navigate).toHaveBeenCalledWith({ href: '/movements', replace: true })
  })

  it('mapea los errores de Supabase a un mensaje claro (P2-23)', async () => {
    mocks.signInWithPassword.mockResolvedValue({
      error: new Error('Invalid login credentials'),
    })
    const { result } = renderHookWithQueryClient(() => useLoginForm())

    await expect(runMutation(result.current.mutate, credentials)).rejects.toThrow(
      'Invalid login credentials',
    )

    expect(mocks.navigate).not.toHaveBeenCalled()
    expect(mocks.error).toHaveBeenCalledWith({
      title: 'Error al iniciar sesión.',
      description: 'Correo o contraseña incorrectos.',
    })
  })

  it('usa el mensaje genérico para errores no mapeados', async () => {
    mocks.signInWithPassword.mockRejectedValue(new Error('boom'))
    const { result } = renderHookWithQueryClient(() => useLoginForm())

    await expect(runMutation(result.current.mutate, credentials)).rejects.toThrow('boom')

    expect(mocks.error).toHaveBeenCalledWith({
      title: 'Error al iniciar sesión.',
      description: 'No se pudo iniciar sesión. Inténtalo de nuevo.',
    })
  })

  it('expone isPending mientras la petición está en curso', async () => {
    mocks.signInWithPassword.mockReturnValue(new Promise(() => {}))
    const { result } = renderHookWithQueryClient(() => useLoginForm())

    result.current.mutate(credentials)

    await waitFor(() => expect(result.current.isPending).toBe(true))
  })
})
