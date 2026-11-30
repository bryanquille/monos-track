import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { deleteAccount } from '../api/settings.api'
import { useAuthStore } from '../../auth/store/authStore'
import { supabase } from '../../../shared/lib/supabase'
import { sileo } from 'sileo'

export const useDeleteAccount = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const setSession = useAuthStore((state) => state.setSession)

  return useMutation({
    mutationFn: deleteAccount,
    onSuccess: async () => {
      queryClient.clear()
      await supabase.auth.signOut()
      setSession(null)
      sileo.success({
        title: 'Cuenta eliminada',
        description: 'Tus datos se borraron correctamente.',
      })
      navigate({ to: '/' })
    },
  })
}
