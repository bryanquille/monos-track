import { useMutation } from '@tanstack/react-query'
import { updatePreferences } from '../api/settings.api'
import { useAuthStore } from '../../auth/store/authStore'

export const useUpdatePreferences = () => {
  const setSession = useAuthStore((state) => state.setSession)

  return useMutation({
    mutationFn: updatePreferences,
    onSuccess: (user) => setSession(user),
  })
}
