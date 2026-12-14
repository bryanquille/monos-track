import { redirect } from '@tanstack/react-router'
import { supabase } from '../../../shared/lib/supabase'
import { useAuthStore } from '../store/authStore'
import { sanitizeRedirect } from './redirects'

/**
 * Resuelve el usuario de la ruta usando el store y, si el arranque aún no ha
 * terminado, pregunta a Supabase. Cualquier fallo se trata como "sin sesión"
 * para no dejar la navegación bloqueada.
 */
export const resolveRouteUser = async () => {
  const { user, isLoading } = useAuthStore.getState()

  if (!isLoading) return user

  try {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession()

    if (error) return null
    return session?.user ?? null
  } catch {
    return null
  }
}

/** Exige sesión; si no existe, redirige al login conservando el destino. */
export const requireAuth = async (redirectTo: string) => {
  const user = await resolveRouteUser()

  if (!user) {
    throw redirect({
      to: '/login',
      search: {
        redirect: sanitizeRedirect(redirectTo),
      },
    })
  }

  return user
}

/** Rutas públicas: si ya hay sesión, evita mostrar login/registro/home. */
export const redirectIfAuthenticated = async (target = '/dashboard') => {
  const user = await resolveRouteUser()

  if (user) {
    throw redirect({
      href: sanitizeRedirect(target),
    })
  }
}
