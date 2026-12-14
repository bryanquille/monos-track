import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { User } from '@supabase/supabase-js'
import { AUTH_SESSION_TIMEOUT_MS, useAuthSessionBootstrap } from './useAuthSessionBootstrap'
import { useAuthStore } from '../store/authStore'
import { queryClient } from '../../../shared/lib/queryClient'

type AuthCallback = (event: string, session: { user: User } | null) => void

const authMocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  unsubscribe: vi.fn(),
  callback: null as AuthCallback | null,
}))

vi.mock('../../../shared/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: authMocks.getSession,
      onAuthStateChange: (callback: AuthCallback) => {
        authMocks.callback = callback
        return { data: { subscription: { unsubscribe: authMocks.unsubscribe } } }
      },
    },
  },
}))

const user = { id: 'user-1' } as User

describe('useAuthSessionBootstrap', () => {
  beforeEach(() => {
    authMocks.getSession.mockReset()
    authMocks.unsubscribe.mockReset()
    authMocks.callback = null
    useAuthStore.setState({ user: null, isLoading: true })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    useAuthStore.setState({ user: null, isLoading: false })
  })

  it('hidrata el usuario desde getSession', async () => {
    authMocks.getSession.mockResolvedValue({ data: { session: { user } }, error: null })

    renderHook(() => useAuthSessionBootstrap())

    await waitFor(() => expect(useAuthStore.getState().user).toBe(user))
    expect(useAuthStore.getState().isLoading).toBe(false)
  })

  it('limpia la caché y la sesión ante un SIGNED_OUT externo', async () => {
    let resolveSession: (value: unknown) => void = () => {}
    authMocks.getSession.mockReturnValue(
      new Promise((resolve) => {
        resolveSession = resolve
      }),
    )
    const clearSpy = vi.spyOn(queryClient, 'clear')

    renderHook(() => useAuthSessionBootstrap())

    act(() => {
      authMocks.callback?.('SIGNED_OUT', null)
    })

    expect(clearSpy).toHaveBeenCalled()
    expect(useAuthStore.getState().user).toBeNull()

    await act(async () => {
      resolveSession({ data: { session: { user } }, error: null })
      await Promise.resolve()
    })

    expect(useAuthStore.getState().user).toBeNull()
  })

  it('deja la app en modo invitado si getSession no responde', async () => {
    vi.useFakeTimers()
    authMocks.getSession.mockReturnValue(new Promise(() => {}))
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    renderHook(() => useAuthSessionBootstrap())

    await act(async () => {
      await vi.advanceTimersByTimeAsync(AUTH_SESSION_TIMEOUT_MS)
    })

    expect(useAuthStore.getState().isLoading).toBe(false)
    expect(useAuthStore.getState().user).toBeNull()
    expect(warnSpy).toHaveBeenCalled()
  })

  it('cancela la suscripción al desmontar', () => {
    authMocks.getSession.mockResolvedValue({ data: { session: null }, error: null })

    const { unmount } = renderHook(() => useAuthSessionBootstrap())
    unmount()

    expect(authMocks.unsubscribe).toHaveBeenCalledTimes(1)
  })
})
