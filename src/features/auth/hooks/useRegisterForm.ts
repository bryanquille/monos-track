import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { RegisterData } from "../schemas/registerSchema";
import { supabase } from "../../../shared/lib/supabase";
import { sileo } from "sileo";

export const useRegisterForm = () => {
  const navigate = useNavigate()
  const { mutate, isPending } = useMutation({
    mutationFn: async (data: RegisterData) => {
      const { error: signUpError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            first_name: data.firstName,
            last_name: data.lastName,
          }
        }
      })
      if (signUpError) throw signUpError
    },
    onSuccess: () => {
      sileo.success({
        title: 'Cuenta creada.',
        description: 'Revisa tu correo para confirmar tu cuenta.',
      })
      navigate({ to: '/login' })
    },
    onError: (error: Error) => {
      sileo.error({
        title: 'No se pudo crear la cuenta.',
        description: error.message,
      })
    }
  })

  return {
    mutate,
    isPending
  }
}
