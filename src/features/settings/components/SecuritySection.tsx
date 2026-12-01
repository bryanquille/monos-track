import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, KeyRound } from 'lucide-react'
import { useState } from 'react'
import type { FocusEventHandler } from 'react'
import { useForm, type UseFormRegisterReturn } from 'react-hook-form'
import { sileo } from 'sileo'
import PasswordStrength from '../../../shared/components/PasswordStrength'
import { Button, Field, Input } from '../../../shared/components/ui'
import { useShowPassword } from '../../../shared/hooks/useShowPassword'
import { CurrentPasswordError } from '../api/settings.api'
import { useChangePassword } from '../hooks/useChangePassword'
import { passwordChangeSchema } from '../schemas/settingsSchemas'
import type { PasswordChangeData } from '../types/settingsTypes'
import { getErrorMessage } from '../utils/settingsErrors'
import SettingsCard from './SettingsCard'

interface PasswordFieldProps {
  id: string
  label: string
  autoComplete: string
  showPassword: boolean
  onToggle: () => void
  registration: UseFormRegisterReturn
  error?: string
  hint?: string
  onFocus?: FocusEventHandler<HTMLInputElement>
  onBlur?: FocusEventHandler<HTMLInputElement>
}

function PasswordField({
  id,
  label,
  autoComplete,
  showPassword,
  onToggle,
  registration,
  error,
  hint,
  onFocus,
  onBlur,
}: PasswordFieldProps) {
  return (
    <Field id={id} label={label} error={error} hint={hint} required>
      {({ id: fieldId, ...control }) => (
        <div className="relative">
          <Input
            id={fieldId}
            type={showPassword ? 'text' : 'password'}
            autoComplete={autoComplete}
            className="pr-12"
            {...registration}
            {...control}
            onFocus={onFocus}
            onBlur={(event) => {
              registration.onBlur(event)
              onBlur?.(event)
            }}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onToggle}
            aria-label={showPassword ? `Ocultar ${label.toLowerCase()}` : `Mostrar ${label.toLowerCase()}`}
            className="absolute top-1/2 right-1 -translate-y-1/2"
          >
            {showPassword ? (
              <EyeOff size={18} aria-hidden="true" />
            ) : (
              <Eye size={18} aria-hidden="true" />
            )}
          </Button>
        </div>
      )}
    </Field>
  )
}

function SecuritySection() {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors },
  } = useForm<PasswordChangeData>({
    resolver: zodResolver(passwordChangeSchema),
    mode: 'onChange',
  })

  const { showPassword: showCurrent, toggleShowPassword: toggleCurrent } = useShowPassword()
  const { showPassword: showNew, toggleShowPassword: toggleNew } = useShowPassword()
  const { showPassword: showConfirm, toggleShowPassword: toggleConfirm } = useShowPassword()
  const [showRequirements, setShowRequirements] = useState(false)

  const changePassword = useChangePassword()

  const onSubmit = async (data: PasswordChangeData) => {
    try {
      await changePassword.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      })
      reset()
      setShowRequirements(false)
      sileo.success({
        title: 'Contraseña actualizada',
        description: 'También cerramos tus otras sesiones activas.',
      })
    } catch (error) {
      if (error instanceof CurrentPasswordError) {
        setError('currentPassword', {
          message: 'La contraseña actual es incorrecta',
        })
        return
      }

      sileo.error({
        title: 'No se pudo cambiar la contraseña',
        description: getErrorMessage(error, 'Inténtalo de nuevo.'),
      })
    }
  }

  return (
    <SettingsCard
      title="Seguridad"
      description="Cambia tu contraseña. Te pediremos la actual para confirmar que eres tú."
      icon={KeyRound}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex w-full flex-col gap-4"
        noValidate
      >
        <PasswordField
          id="currentPassword"
          label="Contraseña actual"
          autoComplete="current-password"
          showPassword={showCurrent}
          onToggle={toggleCurrent}
          registration={register('currentPassword')}
          error={errors.currentPassword?.message}
        />

        <PasswordField
          id="newPassword"
          label="Nueva contraseña"
          autoComplete="new-password"
          showPassword={showNew}
          onToggle={toggleNew}
          registration={register('newPassword')}
          error={errors.newPassword?.message}
          hint="Mínimo 8 caracteres, una mayúscula, un número y un carácter especial."
          onFocus={() => setShowRequirements(true)}
          onBlur={(event) => {
            const nextTarget = event.relatedTarget
            const staysInside =
              nextTarget instanceof Node &&
              event.currentTarget.parentElement?.contains(nextTarget)
            if (!staysInside) setShowRequirements(false)
          }}
        />

        {showRequirements && (
          <PasswordStrength control={control} name="newPassword" />
        )}

        <PasswordField
          id="confirmPassword"
          label="Confirmar nueva contraseña"
          autoComplete="new-password"
          showPassword={showConfirm}
          onToggle={toggleConfirm}
          registration={register('confirmPassword')}
          error={errors.confirmPassword?.message}
        />

        <Button
          type="submit"
          isLoading={changePassword.isPending}
          leftIcon={<KeyRound size={18} aria-hidden="true" />}
          className="w-full md:ml-auto md:w-auto"
        >
          {changePassword.isPending ? 'Actualizando...' : 'Cambiar contraseña'}
        </Button>
      </form>
    </SettingsCard>
  )
}

export default SecuritySection
