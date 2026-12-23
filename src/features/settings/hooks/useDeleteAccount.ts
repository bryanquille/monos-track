import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { deleteAccount } from '../api/settings.api'
import { useAuthStore } from '../../auth/store/authStore'
import { supabase } from '../../../shared/lib/supabase'
import { toast } from '../../../shared/stores/toastStore'

export const useDeleteAccount = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const setSession = useAuthStore((state) => state.setSession)

  return useMutation({
    mutationFn: deleteAccount,
    onSuccess: async ({ storageCleanup }) => {
      queryClient.clear()

      try {
        await supabase.auth.signOut()
      } catch {
        // La cuenta ya no existe: la sesión local se limpia de todos modos.
      } finally {
        setSession(null)
      }

      if (storageCleanup) {
        toast.success({
          title: 'Cuenta eliminada',
          description: 'Tus datos se borraron correctamente.',
        })
      } else {
        toast.warning({
          title: 'Cuenta eliminada',
          description: 'Algunos recibos se limpiarán en segundo plano.',
        })
      }

      navigate({ to: '/' })
    },
  })
}
