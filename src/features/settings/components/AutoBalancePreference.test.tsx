import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { User } from '@supabase/supabase-js'
import { useAuthStore } from '../../auth/store/authStore'
import AutoBalancePreference from './AutoBalancePreference'

const mocks = vi.hoisted(() => ({
  mutateAsync: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  state: { isPending: false },
}))

vi.mock('../hooks/useUpdatePreferences', () => ({
  useUpdatePreferences: () => ({
    mutateAsync: mocks.mutateAsync,
    isPending: mocks.state.isPending,
  }),
}))

vi.mock('../../../shared/stores/toastStore', () => ({
  toast: {
    success: mocks.success,
    error: mocks.error,
  },
}))

const makeUser = (enabled: boolean) =>
  ({
    id: 'user-1',
    email: 'ana@example.com',
    user_metadata: {
      preferences: { auto_balance_carry_over: enabled },
    },
  }) as unknown as User

const renderPreference = (enabled = false) => {
  useAuthStore.setState({ user: makeUser(enabled), isLoading: false })
  render(<AutoBalancePreference />)
}

describe('AutoBalancePreference', () => {
  beforeEach(() => {
    mocks.mutateAsync.mockReset().mockResolvedValue(undefined)
    mocks.success.mockReset()
    mocks.error.mockReset()
    mocks.state.isPending = false
  })

  it('refleja la preferencia guardada y explica que es próximamente', () => {
    renderPreference(true)

    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByText('Próximamente')).toBeInTheDocument()
    expect(screen.getByText(/Por ahora solo guardamos tu preferencia/)).toBeInTheDocument()
  })

  it('guarda el cambio y confirma con un toast', async () => {
    renderPreference(false)

    fireEvent.click(screen.getByRole('switch'))

    await waitFor(() =>
      expect(mocks.mutateAsync).toHaveBeenCalledWith({ auto_balance_carry_over: true }),
    )
    expect(mocks.success).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Preferencia guardada' }),
    )
  })

  it('revierte el cambio si falla la API', async () => {
    mocks.mutateAsync.mockRejectedValue(new Error('Fallo de red'))
    renderPreference(false)

    fireEvent.click(screen.getByRole('switch'))
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true')

    await waitFor(() =>
      expect(mocks.error).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'No se pudo guardar la preferencia' }),
      ),
    )
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false')
  })

  it('se deshabilita mientras guarda', () => {
    mocks.state.isPending = true
    renderPreference(false)

    expect(screen.getByRole('switch')).toBeDisabled()
  })
})
