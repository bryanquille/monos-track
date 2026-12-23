import { useMutation } from '@tanstack/react-query'
import { useNavigate, useSearch } from '@tanstack/react-router'
import type { RegisterData } from '../schemas/registerSchema'
import { supabase } from '../../../shared/lib/supabase'
import { toast } from '../../../shared/stores/toastStore'
import { getAuthErrorMessage } from '../utils/authErrors'

export const useRegisterForm = () => {
  const navigate = useNavigate()
  const { redirect } = useSearch({ from: '/register' })
  const { mutate, isPending } = useMutation({
    mutationFn: async (data: RegisterData) => {
      const { error: signUpError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            first_name: data.firstName,
            last_name: data.lastName,
          },
        },
      })
      if (signUpError) throw signUpError
    },
    onSuccess: () => {
      toast.success({
        title: 'Registro exitoso',
        description: 'Revisa tu correo para confirmar tu cuenta.',
      })
      navigate({
        to: '/login',
        search: redirect ? { redirect } : {},
        replace: true,
      })
    },
    onError: (error: Error) => {
      toast.error({
        title: 'Error al registrar la cuenta',
        description: getAuthErrorMessage(error, 'No se pudo crear la cuenta. Inténtalo de nuevo.'),
      })
    },
  })

  return {
    mutate,
    isPending,
  }
}
