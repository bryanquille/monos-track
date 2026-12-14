import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import SettingsPage from './SettingsPage'

vi.mock('../components/ProfileSection', () => ({ default: () => <section>Perfil</section> }))
vi.mock('../components/PreferencesSection', () => ({
  default: () => <section>Preferencias</section>,
}))
vi.mock('../components/SecuritySection', () => ({ default: () => <section>Seguridad</section> }))
vi.mock('../components/DangerZoneSection', () => ({
  default: () => <section>Zona de peligro</section>,
}))

describe('SettingsPage', () => {
  it('muestra el encabezado y las cuatro secciones', () => {
    render(<SettingsPage />)

    expect(screen.getByRole('heading', { name: 'Configuración' })).toBeInTheDocument()
    expect(
      screen.getByText('Gestiona tu perfil, preferencias, seguridad y cuenta.'),
    ).toBeInTheDocument()
    for (const section of ['Perfil', 'Preferencias', 'Seguridad', 'Zona de peligro']) {
      expect(screen.getByText(section)).toBeInTheDocument()
    }
  })
})
