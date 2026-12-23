import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { User } from '@supabase/supabase-js'
import ProfileSection from './ProfileSection'
import { useAuthStore } from '../../auth/store/authStore'

const mocks = vi.hoisted(() => ({
  mutateAsync: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}))

vi.mock('../hooks/useUpdateProfile', () => ({
  useUpdateProfile: () => ({
    mutateAsync: mocks.mutateAsync,
    isPending: false,
  }),
}))

vi.mock('../../../shared/stores/toastStore', () => ({
  toast: {
    success: mocks.success,
    error: mocks.error,
  },
}))

const user = {
  id: 'user-1',
  email: 'ana@example.com',
  user_metadata: {
    first_name: 'Ana',
    last_name: 'Pérez',
  },
} as unknown as User

describe('ProfileSection', () => {
  beforeEach(() => {
    mocks.mutateAsync.mockReset()
    mocks.success.mockReset()
    mocks.error.mockReset()
    useAuthStore.setState({ user, isLoading: false })
  })

  it('muestra el perfil y el email de solo lectura', () => {
    render(<ProfileSection />)

    expect(screen.getByLabelText('Nombre')).toHaveValue('Ana')
    expect(screen.getByLabelText('Apellido')).toHaveValue('Pérez')

    const email = screen.getByLabelText('Correo electrónico')
    expect(email).toHaveValue('ana@example.com')
    expect(email).toHaveAttribute('readonly')
    expect(email).toHaveAttribute('aria-readonly', 'true')
  })

  it('guarda los cambios y confirma con un toast', async () => {
    mocks.mutateAsync.mockResolvedValue({
      ...user,
      user_metadata: { first_name: 'Ana María', last_name: 'Pérez' },
    })

    render(<ProfileSection />)

    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Ana María' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    await waitFor(() =>
      expect(mocks.mutateAsync).toHaveBeenCalledWith({
        first_name: 'Ana María',
        last_name: 'Pérez',
      }),
    )
    expect(mocks.success).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Perfil actualizado' }),
    )
  })

  it('valida los campos obligatorios sin llamar a la API', async () => {
    render(<ProfileSection />)

    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: '' } })
    fireEvent.change(screen.getByLabelText('Apellido'), { target: { value: '   ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findAllByRole('alert')).toHaveLength(2)
    expect(mocks.mutateAsync).not.toHaveBeenCalled()
  })

  it('muestra un toast de error si falla la actualización', async () => {
    mocks.mutateAsync.mockRejectedValue(new Error('Fallo de red'))

    render(<ProfileSection />)

    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    await waitFor(() =>
      expect(mocks.error).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'No se pudo actualizar el perfil' }),
      ),
    )
  })
})
