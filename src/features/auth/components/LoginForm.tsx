import { ArrowRight, Eye, EyeOff } from "lucide-react"
import { useForm, type SubmitHandler } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { LoginSchema, type LoginData } from "../schemas/loginSchema"
import { useShowPassword } from "../../../shared/hooks/useShowPassword"
import { useLoginForm } from "../hooks/useLoginForm"
import { Button, Field, Input } from "../../../shared/components/ui"

function LoginForm() {
  const { showPassword, toggleShowPassword } = useShowPassword()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LoginData>({
    resolver: zodResolver(LoginSchema),
  })
  const { mutate, isPending } = useLoginForm()

  const onSubmit: SubmitHandler<LoginData> = (data) => {
    mutate(data, {
      onSuccess: () => reset(),
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Field id="email" label="Correo electrónico" error={errors.email?.message} required>
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type="email"
            placeholder="tu@email.com"
            autoComplete="email"
            invalid={Boolean(errors.email)}
            {...register("email")}
          />
        )}
      </Field>

      <Field id="password" label="Contraseña" error={errors.password?.message} required>
        {(fieldProps) => (
          <div className="relative">
            <Input
              {...fieldProps}
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="current-password"
              invalid={Boolean(errors.password)}
              className="pr-11"
              {...register("password")}
            />
            <button
              type="button"
              onClick={toggleShowPassword}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              aria-controls="password"
              className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-gray-text transition-colors hover:bg-slate-100 hover:text-secondary-light focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none dark:text-neutral-light/80 dark:hover:bg-white/5 dark:hover:text-neutral-dark"
            >
              {showPassword ? (
                <EyeOff size={18} aria-hidden="true" />
              ) : (
                <Eye size={18} aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </Field>

      <Button
        type="submit"
        isLoading={isPending}
        rightIcon={<ArrowRight size={18} aria-hidden="true" />}
        className="mt-2 w-full"
      >
        Iniciar sesión
      </Button>
    </form>
  )
}

export default LoginForm
