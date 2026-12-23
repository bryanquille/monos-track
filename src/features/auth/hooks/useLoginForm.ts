import { useNavigate, useSearch } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
import type { LoginData } from '../schemas/loginSchema'
import { supabase } from '../../../shared/lib/supabase'
import { toast } from '../../../shared/stores/toastStore'
import { getAuthErrorMessage } from '../utils/authErrors'

export const useLoginForm = () => {
  const navigate = useNavigate()
  const { redirect } = useSearch({ from: '/login' })

  const { mutate, isPending } = useMutation({
    mutationFn: async (data: LoginData) => {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })
      if (signInError) throw signInError
    },
    onSuccess: () => {
      navigate({ href: redirect ?? '/dashboard', replace: true })
    },
    onError: (error: Error) => {
      toast.error({
        title: 'Error al iniciar sesión.',
        description: getAuthErrorMessage(error, 'No se pudo iniciar sesión. Inténtalo de nuevo.'),
      })
    },
  })

  return {
    mutate,
    isPending,
  }
}
