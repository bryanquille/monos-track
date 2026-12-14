import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { User } from '@supabase/supabase-js'
import { useAuthStore } from './authStore'
import { queryClient } from '../../../shared/lib/queryClient'

const authMocks = vi.hoisted(() => ({
  signOut: vi.fn(),
}))

vi.mock('../../../shared/lib/supabase', () => ({
  supabase: {
    auth: {
      signOut: authMocks.signOut,
    },
  },
}))

const user = { id: 'user-1' } as User

describe('authStore.logout', () => {
  beforeEach(() => {
    authMocks.signOut.mockReset()
    useAuthStore.setState({ user, isLoading: false })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    useAuthStore.setState({ user: null, isLoading: false })
  })

  it('cierra la sesión y limpia la caché', async () => {
    authMocks.signOut.mockResolvedValue({ error: null })
    const clearSpy = vi.spyOn(queryClient, 'clear')

    await useAuthStore.getState().logout()

    expect(authMocks.signOut).toHaveBeenCalledTimes(1)
    expect(clearSpy).toHaveBeenCalledTimes(1)
    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().isLoading).toBe(false)
  })

  it('limpia la sesión local aunque falle la revocación remota', async () => {
    authMocks.signOut.mockRejectedValue(new Error('network'))
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const clearSpy = vi.spyOn(queryClient, 'clear')

    await expect(useAuthStore.getState().logout()).resolves.toBeUndefined()

    expect(clearSpy).toHaveBeenCalledTimes(1)
    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().isLoading).toBe(false)
  })
})
