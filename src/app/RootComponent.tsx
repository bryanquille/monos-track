import { Outlet } from '@tanstack/react-router'
import { useTheme } from '../shared/stores/themeStore'
import { useEffect } from 'react'
import { useAuthStore } from '../features/auth/store/authStore'
import { useAuthSessionBootstrap } from '../features/auth/hooks/useAuthSessionBootstrap'
import { useSignedOutRedirect } from '../features/auth/hooks/useSignedOutRedirect'
import FullScreenLoader from '../shared/components/FullScreenLoader'
import Toaster from '../shared/components/toast/Toaster'

function RootComponent() {
  const isDark = useTheme((state) => state.isDark)

  const isLoading = useAuthStore((state) => state.isLoading)

  useAuthSessionBootstrap()
  useSignedOutRedirect()

  // Manage light/dark theme
  useEffect(() => {
    const root = window.document.documentElement
    root.classList.toggle('dark', isDark)
    root.style.colorScheme = isDark ? 'dark' : 'light'
  }, [isDark])

  if (isLoading) return <FullScreenLoader text="Sincronizando Monos Track..." />

  return (
    <>
      <Toaster />
      <Outlet />
    </>
  )
}

export default RootComponent
