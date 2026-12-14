import { createFileRoute } from '@tanstack/react-router'
import LoginPage from '../features/auth/pages/LoginPage'
import { DEFAULT_AUTH_REDIRECT, sanitizeRedirect } from '../features/auth/utils/redirects'
import { redirectIfAuthenticated } from '../features/auth/utils/routeGuards'

export const Route = createFileRoute('/login')({
  validateSearch: (search): { redirect?: string } => {
    if (typeof search.redirect !== 'string') {
      return {}
    }

    return { redirect: sanitizeRedirect(search.redirect) }
  },
  beforeLoad: async ({ search }) => {
    await redirectIfAuthenticated(search.redirect ?? DEFAULT_AUTH_REDIRECT)
  },
  component: LoginPage,
})
