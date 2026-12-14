import { useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { queryClient } from '../../../shared/lib/queryClient'
import { useAuthStore } from '../store/authStore'

const PROTECTED_PREFIX = '/dashboard'

/**
 * Si la sesión desaparece mientras el usuario está en una ruta protegida
 * (por ejemplo, porque se revocó desde otro dispositivo), vuelve al login.
 *
 * La navegación se completa antes de vaciar la caché para que las queries
 * activas del dashboard, al desmontarse, no vuelvan a poblarla.
 */
export const useSignedOutRedirect = () => {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const isLoading = useAuthStore((state) => state.isLoading)

  useEffect(() => {
    if (isLoading || user) return

    const { pathname, search, hash } = window.location
    if (!pathname.startsWith(PROTECTED_PREFIX)) return

    void navigate({
      to: '/login',
      search: { redirect: `${pathname}${search}${hash}` },
      replace: true,
    }).finally(() => {
      queryClient.clear()
    })
  }, [isLoading, navigate, user])
}
