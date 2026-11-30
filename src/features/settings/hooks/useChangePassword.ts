import { useMutation } from '@tanstack/react-query'
import { changePassword } from '../api/settings.api'

export const useChangePassword = () =>
  useMutation({
    mutationFn: changePassword,
  })
