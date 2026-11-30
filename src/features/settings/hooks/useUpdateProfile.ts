import { useMutation } from '@tanstack/react-query'
import { updateProfile } from '../api/settings.api'
import { useAuthStore } from '../../auth/store/authStore'

export const useUpdateProfile = () => {
  const setSession = useAuthStore((state) => state.setSession)

  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (user) => setSession(user),
  })
}
