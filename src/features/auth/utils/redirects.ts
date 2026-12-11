export const DEFAULT_AUTH_REDIRECT = '/dashboard'

const AUTH_ROUTES = ['/login', '/register']

const isAuthRoute = (value: string) => {
  return AUTH_ROUTES.some((route) => {
    return (
      value === route ||
      value.startsWith(`${route}?`) ||
      value.startsWith(`${route}#`) ||
      value.startsWith(`${route}/`)
    )
  })
}

export const sanitizeRedirect = (value: unknown) => {
  if (typeof value !== 'string') return DEFAULT_AUTH_REDIRECT
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return DEFAULT_AUTH_REDIRECT
  }
  if (isAuthRoute(value)) return DEFAULT_AUTH_REDIRECT

  return value
}
