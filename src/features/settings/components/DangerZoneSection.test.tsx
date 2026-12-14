import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { User } from '@supabase/supabase-js'
import { useAuthStore } from '../../auth/store/authStore'
import DangerZoneSection from './DangerZoneSection'

vi.mock('./DeleteAccountModal', () => ({
  default: ({ email, onClose }: { email: string; onClose: () => void }) => (
    <div role="dialog" aria-label="Eliminar cuenta de prueba">
      <p>{email}</p>
      <button type="button" onClick={onClose}>
        Cerrar modal de prueba
      </button>
    </div>
  ),
}))

const user = {
  id: 'user-1',
  email: 'ana@example.com',
  user_metadata: {},
} as unknown as User

describe('DangerZoneSection', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, isLoading: false })
  })

  it('explica la acción destructiva', () => {
    render(<DangerZoneSection />)

    expect(screen.getByRole('heading', { name: 'Zona de peligro' })).toBeInTheDocument()
    expect(
      screen.getByText(/borrará todos tus movimientos, recibos, categorías y preferencias/),
    ).toBeInTheDocument()
  })

  it('deshabilita el botón si no hay email de usuario', () => {
    render(<DangerZoneSection />)

    expect(screen.getByRole('button', { name: 'Eliminar cuenta' })).toBeDisabled()
  })

  it('abre y cierra el modal de eliminación', () => {
    useAuthStore.setState({ user, isLoading: false })
    render(<DangerZoneSection />)

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar cuenta' }))
    expect(screen.getByRole('dialog', { name: 'Eliminar cuenta de prueba' })).toHaveTextContent(
      'ana@example.com',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar modal de prueba' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
