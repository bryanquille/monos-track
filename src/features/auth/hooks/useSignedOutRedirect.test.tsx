import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { User } from '@supabase/supabase-js'
import { useSignedOutRedirect } from './useSignedOutRedirect'
import { useAuthStore } from '../store/authStore'
import { queryClient } from '../../../shared/lib/queryClient'

const routerMocks = vi.hoisted(() => ({
  navigate: vi.fn(),
}))

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => routerMocks.navigate,
}))

const user = { id: 'user-1' } as User

describe('useSignedOutRedirect', () => {
  beforeEach(() => {
    routerMocks.navigate.mockReset().mockResolvedValue(undefined)
    useAuthStore.setState({ user: null, isLoading: false })
    window.history.pushState({}, '', '/dashboard')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    useAuthStore.setState({ user: null, isLoading: false })
    window.history.pushState({}, '', '/')
  })

  it('redirige al login y limpia la caché al perder la sesión en una ruta protegida', async () => {
    const clearSpy = vi.spyOn(queryClient, 'clear')

    renderHook(() => useSignedOutRedirect())

    await waitFor(() => expect(clearSpy).toHaveBeenCalledTimes(1))
    expect(routerMocks.navigate).toHaveBeenCalledWith({
      to: '/login',
      search: { redirect: '/dashboard' },
      replace: true,
    })
  })

  it('conserva la ruta completa como destino tras el login', async () => {
    window.history.pushState({}, '', '/dashboard/movements?filtro=mes')

    renderHook(() => useSignedOutRedirect())

    await waitFor(() =>
      expect(routerMocks.navigate).toHaveBeenCalledWith(
        expect.objectContaining({
          search: { redirect: '/dashboard/movements?filtro=mes' },
        }),
      ),
    )
  })

  it('no redirige en rutas públicas', async () => {
    window.history.pushState({}, '', '/')
    const clearSpy = vi.spyOn(queryClient, 'clear')

    renderHook(() => useSignedOutRedirect())
    await Promise.resolve()

    expect(routerMocks.navigate).not.toHaveBeenCalled()
    expect(clearSpy).not.toHaveBeenCalled()
  })

  it('no redirige si la sesión sigue activa', async () => {
    useAuthStore.setState({ user, isLoading: false })

    renderHook(() => useSignedOutRedirect())
    await Promise.resolve()

    expect(routerMocks.navigate).not.toHaveBeenCalled()
  })

  it('espera a que termine el arranque de la sesión', async () => {
    useAuthStore.setState({ user: null, isLoading: true })

    const { rerender } = renderHook(() => useSignedOutRedirect())
    await Promise.resolve()
    expect(routerMocks.navigate).not.toHaveBeenCalled()

    useAuthStore.setState({ isLoading: false })
    rerender()

    await waitFor(() => expect(routerMocks.navigate).toHaveBeenCalledTimes(1))
  })
})
