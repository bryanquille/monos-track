import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { User } from '@supabase/supabase-js'
import UserName from './UserName'
import { useAuthStore } from '../../features/auth/store/authStore'

const createUser = (metadata: Record<string, unknown>) =>
  ({ user_metadata: metadata }) as unknown as User

describe('UserName', () => {
  afterEach(() => {
    useAuthStore.setState({ user: null, isLoading: false })
  })

  it('muestra el nombre completo del usuario', () => {
    useAuthStore.setState({ user: createUser({ first_name: 'Ana', last_name: 'Pérez' }) })

    render(<UserName />)

    expect(screen.getByText(/Ana Pérez/)).toBeInTheDocument()
  })

  it('usa un fallback cuando falta el nombre', () => {
    useAuthStore.setState({ user: createUser({}) })

    render(<UserName />)

    expect(screen.getByText(/Invitado/)).toBeInTheDocument()
  })
})
