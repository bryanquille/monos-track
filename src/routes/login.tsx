import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore } from '../features/auth/store/authStore'
import { supabase } from '../shared/lib/supabase'
import LoginPage from '../features/auth/pages/LoginPage';

function sanitizeRedirect(value: unknown): string {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) {
    return '/dashboard'
  }

  return value
}

export const Route = createFileRoute('/login')({
  validateSearch: (search): { redirect?: string } => {
    if (typeof search.redirect !== 'string') {
      return {}
    }

    return { redirect: sanitizeRedirect(search.redirect) }
  },
  beforeLoad: async ({ search }) => {
    const state = useAuthStore.getState()
    let user = state.user
    const isLoading = state.isLoading

    if (isLoading) {
      const { data: { session } } = await supabase.auth.getSession()
      user = session?.user ?? null
    }

    if (user) {
      throw redirect({ to: search.redirect ?? '/dashboard' })
    }
  },
  component: LoginPage,
})