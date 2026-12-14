import { useEffect } from 'react'
import { supabase } from '../../../shared/lib/supabase'
import { queryClient } from '../../../shared/lib/queryClient'
import { useAuthStore } from '../store/authStore'

export const AUTH_SESSION_TIMEOUT_MS = 8000

const getSessionWithTimeout = () => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined

  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error('La sesión tardó demasiado en responder.'))
    }, AUTH_SESSION_TIMEOUT_MS)
  })

  return {
    promise: Promise.race([supabase.auth.getSession(), timeout]),
    clear: () => {
      if (timeoutId) clearTimeout(timeoutId)
    },
  }
}

/**
 * Sincroniza la sesión de Supabase con el store al arrancar.
 *
 * - Suscribe primero a los eventos para no perder cambios de sesión.
 * - Ignora el resultado de `getSession` si ya llegó un evento de Auth.
 * - Si `getSession` no responde, deja la app en modo invitado tras el timeout.
 * - Limpia la caché de TanStack Query ante un cierre de sesión externo.
 */
export const useAuthSessionBootstrap = () => {
  const setSession = useAuthStore((state) => state.setSession)

  useEffect(() => {
    let isActive = true
    let receivedAuthEvent = false

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      receivedAuthEvent = true

      if (event === 'SIGNED_OUT') queryClient.clear()
      if (!isActive) return

      setSession(session?.user ?? null)
    })

    const { promise, clear } = getSessionWithTimeout()

    promise
      .then(({ data: { session } }) => {
        if (!isActive || receivedAuthEvent) return
        setSession(session?.user ?? null)
      })
      .catch((error: unknown) => {
        if (!isActive || receivedAuthEvent) return
        console.warn('No se pudo recuperar la sesión a tiempo:', error)
        setSession(null)
      })
      .finally(clear)

    return () => {
      isActive = false
      clear()
      subscription.unsubscribe()
    }
  }, [setSession])
}
