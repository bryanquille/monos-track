import { Outlet } from '@tanstack/react-router'
import { useTheme } from '../shared/stores/themeStore'
import { useEffect } from 'react'
import { useAuthStore } from '../features/auth/store/authStore'
import { supabase } from '../shared/lib/supabase'
import FullScreenLoader from '../shared/components/FullScreenLoader'
import { Toaster } from 'sileo'

function RootComponent() {
  const isDark = useTheme((state) => state.isDark)

  const isLoading = useAuthStore((state) => state.isLoading)
  const setSession = useAuthStore((state) => state.setSession)

  // Manage light/dark theme
  useEffect(() => {
    const root = window.document.documentElement
    if (isDark) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [isDark])

  // Manage session
  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data: { session }, error }) => {
        if (error) {
          console.error('No se pudo recuperar la sesión:', error.message)
        }
        setSession(session?.user ?? null)
      })
      .catch((error) => {
        // Si falla la petición, salimos del loader y dejamos que los guards
        // redirijan a login en lugar de quedarnos cargando indefinidamente.
        console.error('No se pudo recuperar la sesión:', error)
        setSession(null)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session?.user ?? null)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [setSession])

  if (isLoading) return <FullScreenLoader text="Sincronizando Monos Track..." />

  return (
    <>
      <Toaster position="top-center" />
      <Outlet />
    </>
  )
}

export default RootComponent
