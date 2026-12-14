import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { isRedirect } from '@tanstack/react-router'
import type { User } from '@supabase/supabase-js'
import { redirectIfAuthenticated, requireAuth, resolveRouteUser } from './routeGuards'
import { useAuthStore } from '../store/authStore'

const authMocks = vi.hoisted(() => ({
  getSession: vi.fn(),
}))

vi.mock('../../../shared/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: authMocks.getSession,
    },
  },
}))

const user = { id: 'user-1' } as User

const getThrown = async (promise: Promise<unknown>) => {
  try {
    await promise
  } catch (error) {
    return error
  }

  throw new Error('La promesa no lanzó ningún error')
}

describe('routeGuards', () => {
  beforeEach(() => {
    authMocks.getSession.mockReset()
    useAuthStore.setState({ user: null, isLoading: true })
  })

  afterEach(() => {
    useAuthStore.setState({ user: null, isLoading: false })
  })

  describe('resolveRouteUser', () => {
    it('usa el usuario del store cuando la sesión ya está resuelta', async () => {
      useAuthStore.setState({ user, isLoading: false })

      await expect(resolveRouteUser()).resolves.toBe(user)
      expect(authMocks.getSession).not.toHaveBeenCalled()
    })

    it('consulta Supabase mientras la sesión sigue cargando', async () => {
      authMocks.getSession.mockResolvedValue({ data: { session: { user } }, error: null })

      await expect(resolveRouteUser()).resolves.toBe(user)
      expect(authMocks.getSession).toHaveBeenCalledTimes(1)
    })

    it('trata los errores de Supabase como ausencia de sesión', async () => {
      authMocks.getSession.mockResolvedValue({ data: { session: null }, error: new Error('boom') })

      await expect(resolveRouteUser()).resolves.toBeNull()
    })

    it('trata las excepciones de getSession como ausencia de sesión', async () => {
      authMocks.getSession.mockRejectedValue(new Error('network'))

      await expect(resolveRouteUser()).resolves.toBeNull()
    })
  })

  describe('requireAuth', () => {
    it('deja pasar al usuario autenticado', async () => {
      useAuthStore.setState({ user, isLoading: false })

      await expect(requireAuth('/dashboard/settings')).resolves.toBe(user)
    })

    it('redirige al login conservando la ruta de destino', async () => {
      useAuthStore.setState({ user: null, isLoading: false })

      const redirectError = await getThrown(requireAuth('/dashboard/movements'))

      expect(isRedirect(redirectError)).toBe(true)
      expect((redirectError as Response & { options: unknown }).options).toMatchObject({
        to: '/login',
        search: { redirect: '/dashboard/movements' },
      })
    })
  })

  describe('redirectIfAuthenticated', () => {
    it('no hace nada si no hay sesión', async () => {
      useAuthStore.setState({ user: null, isLoading: false })

      await expect(redirectIfAuthenticated()).resolves.toBeUndefined()
    })

    it('redirige a la ruta indicada si ya hay sesión', async () => {
      useAuthStore.setState({ user, isLoading: false })

      const redirectError = await getThrown(redirectIfAuthenticated('/dashboard'))

      expect(isRedirect(redirectError)).toBe(true)
      expect((redirectError as Response & { options: { href?: string } }).options.href).toBe(
        '/dashboard',
      )
    })

    it('sanea destinos que apuntan a login o registro', async () => {
      useAuthStore.setState({ user, isLoading: false })

      const redirectError = await getThrown(redirectIfAuthenticated('/login'))

      expect((redirectError as Response & { options: { href?: string } }).options.href).toBe(
        '/dashboard',
      )
    })
  })
})
