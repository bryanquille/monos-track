import { createFileRoute } from '@tanstack/react-router'
import RegisterPage from '../features/auth/pages/RegisterPage'
import { DEFAULT_AUTH_REDIRECT, sanitizeRedirect } from '../features/auth/utils/redirects'
import { redirectIfAuthenticated } from '../features/auth/utils/routeGuards'

export const Route = createFileRoute('/register')({
  validateSearch: (search): { redirect?: string } => {
    if (typeof search.redirect !== 'string') {
      return {}
    }

    return { redirect: sanitizeRedirect(search.redirect) }
  },
  beforeLoad: async ({ search }) => {
    await redirectIfAuthenticated(search.redirect ?? DEFAULT_AUTH_REDIRECT)
  },
  component: RegisterPage,
})
