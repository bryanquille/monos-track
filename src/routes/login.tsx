import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore } from '../features/auth/store/authStore'
import { supabase } from '../shared/lib/supabase'
import LoginPage from '../features/auth/pages/LoginPage'
import { DEFAULT_AUTH_REDIRECT, sanitizeRedirect } from '../features/auth/utils/redirects'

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
      const {
        data: { session },
      } = await supabase.auth.getSession()
      user = session?.user ?? null
    }

    if (user) {
      throw redirect({ href: search.redirect ?? DEFAULT_AUTH_REDIRECT })
    }
  },
  component: LoginPage,
})
