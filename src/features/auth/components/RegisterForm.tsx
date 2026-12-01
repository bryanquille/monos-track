import { Eye, EyeOff } from "lucide-react"
import { useState } from "react"
import { useForm, type SubmitHandler } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { RegisterSchema, type RegisterData } from "../schemas/registerSchema"
import { useShowPassword } from "../../../shared/hooks/useShowPassword"
import PasswordStrength from "../../../shared/components/PasswordStrength"
import { useRegisterForm } from "../hooks/useRegisterForm"
import { Button, Field, Input } from "../../../shared/components/ui"
import { cn } from "../../../shared/utils/cn"

function RegisterForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    control,
  } = useForm<RegisterData>({
    resolver: zodResolver(RegisterSchema),
    mode: "onChange",
  })
  const { showPassword, toggleShowPassword } = useShowPassword()
  const {
    showPassword: showConfirmPassword,
    toggleShowPassword: toggleShowConfirmPassword,
  } = useShowPassword()
  const [showPasswordReq, setShowPasswordReq] = useState(false)
  const { mutate, isPending } = useRegisterForm()

  const onSubmit: SubmitHandler<RegisterData> = (data) => {
    mutate(data, {
      onSuccess: () => reset(),
    })
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid grid-cols-1 gap-4 md:grid-cols-2"
    >
      <Field
        id="firstName"
        label="Nombre(s)"
        error={errors.firstName?.message}
        required
      >
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type="text"
            placeholder="Alejandro"
            autoComplete="given-name"
            invalid={Boolean(errors.firstName)}
            {...register("firstName")}
          />
        )}
      </Field>

      <Field
        id="lastName"
        label="Apellido(s)"
        error={errors.lastName?.message}
        required
      >
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type="text"
            placeholder="Martínez"
            autoComplete="family-name"
            invalid={Boolean(errors.lastName)}
            {...register("lastName")}
          />
        )}
      </Field>

      <Field
        id="email"
        label="Correo electrónico"
        error={errors.email?.message}
        required
        className="md:col-span-2"
      >
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type="email"
            placeholder="alejandro_martinez@email.com"
            autoComplete="email"
            invalid={Boolean(errors.email)}
            {...register("email")}
          />
        )}
      </Field>

      <div className="flex flex-col gap-2">
        <Field
          id="password"
          label="Contraseña"
          error={errors.password?.message}
          required
        >
          {(fieldProps) => (
            <div className="relative">
              <Input
                {...fieldProps}
                type={showPassword ? "text" : "password"}
                placeholder="••••••••••"
                autoComplete="new-password"
                invalid={Boolean(errors.password)}
                className="pr-11"
                onFocus={() => setShowPasswordReq(true)}
                {...register("password", {
                  onBlur: () => setShowPasswordReq(false),
                })}
              />
              <button
                type="button"
                onClick={toggleShowPassword}
                onMouseDown={(event) => event.preventDefault()}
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
        {showPasswordReq && <PasswordStrength control={control} />}
      </div>

      <Field
        id="confirmPassword"
        label="Confirmar contraseña"
        error={errors.confirmPassword?.message}
        required
      >
        {(fieldProps) => (
          <div className="relative">
            <Input
              {...fieldProps}
              type={showConfirmPassword ? "text" : "password"}
              placeholder="••••••••••"
              autoComplete="new-password"
              invalid={Boolean(errors.confirmPassword)}
              className="pr-11"
              {...register("confirmPassword")}
            />
            <button
              type="button"
              onClick={toggleShowConfirmPassword}
              aria-label={
                showConfirmPassword ? "Ocultar contraseña" : "Mostrar contraseña"
              }
              aria-controls="confirmPassword"
              className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-gray-text transition-colors hover:bg-slate-100 hover:text-secondary-light focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none dark:text-neutral-light/80 dark:hover:bg-white/5 dark:hover:text-neutral-dark"
            >
              {showConfirmPassword ? (
                <EyeOff size={18} aria-hidden="true" />
              ) : (
                <Eye size={18} aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </Field>

      <div className="flex flex-col gap-1.5 md:col-span-2">
        <div className="flex items-start gap-2.5">
          <input
            type="checkbox"
            id="termsAndConditions"
            aria-invalid={Boolean(errors.termsAndConditions)}
            aria-describedby={
              errors.termsAndConditions ? "termsAndConditions-error" : undefined
            }
            className={cn(
              "mt-0.5 size-4 shrink-0 rounded border-neutral-light text-primary accent-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none",
              errors.termsAndConditions && "border-red-500",
            )}
            {...register("termsAndConditions")}
          />
          <label
            htmlFor="termsAndConditions"
            className="text-sm text-gray-text dark:text-neutral-light/80"
          >
            Acepto los términos de uso y la política de privacidad de Monos Track.
          </label>
        </div>
        {errors.termsAndConditions && (
          <p
            id="termsAndConditions-error"
            role="alert"
            className="text-sm text-red-600 dark:text-red-400"
          >
            {errors.termsAndConditions.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        isLoading={isPending}
        className="w-full md:col-span-2"
      >
        Crear cuenta
      </Button>
    </form>
  )
}

export default RegisterForm
