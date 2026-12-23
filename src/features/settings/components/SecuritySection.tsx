import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, KeyRound, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import type { FocusEventHandler } from 'react'
import { useForm, type UseFormRegisterReturn } from 'react-hook-form'
import { toast } from '../../../shared/stores/toastStore'
import PasswordStrength from '../../../shared/components/PasswordStrength'
import { useShowPassword } from '../../../shared/hooks/useShowPassword'
import { cn } from '../../../shared/utils/cn'
import { CurrentPasswordError } from '../api/settings.api'
import { useChangePassword } from '../hooks/useChangePassword'
import { passwordChangeSchema } from '../schemas/settingsSchemas'
import type { PasswordChangeData } from '../types/settingsTypes'
import { getErrorMessage } from '../utils/settingsErrors'
import {
  settingsErrorClassName,
  settingsInputClassName,
  settingsLabelClassName,
  settingsPrimaryButtonClassName,
} from '../utils/settingsStyles'
import SettingsCard from './SettingsCard'

interface PasswordInputProps {
  id: string
  label: string
  autoComplete: string
  showPassword: boolean
  onToggle: () => void
  registration: UseFormRegisterReturn
  error?: string
  describedBy?: string
  onFocus?: FocusEventHandler<HTMLInputElement>
  onBlur?: FocusEventHandler<HTMLInputElement>
}

function PasswordInput({
  id,
  label,
  autoComplete,
  showPassword,
  onToggle,
  registration,
  error,
  describedBy,
  onFocus,
  onBlur,
}: PasswordInputProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={settingsLabelClassName}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn(settingsInputClassName, 'pr-12')}
          {...registration}
          onFocus={onFocus}
          onBlur={(event) => {
            registration.onBlur(event)
            onBlur?.(event)
          }}
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={
            showPassword ? `Ocultar ${label.toLowerCase()}` : `Mostrar ${label.toLowerCase()}`
          }
          className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-secondary-light/60 hover:text-primary dark:text-neutral-dark/60 dark:hover:text-primary"
        >
          {showPassword ? (
            <EyeOff size={18} aria-hidden="true" />
          ) : (
            <Eye size={18} aria-hidden="true" />
          )}
        </button>
      </div>
      {error && (
        <p role="alert" className={settingsErrorClassName}>
          {error}
        </p>
      )}
    </div>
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
      const result = await changePassword.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      })
      reset()
      setShowRequirements(false)

      if (result.otherSessionsClosed) {
        toast.success({
          title: 'Contraseña actualizada',
          description: 'También cerramos tus otras sesiones activas.',
        })
      } else {
        toast.warning({
          title: 'Contraseña actualizada',
          description: 'No pudimos cerrar tus otras sesiones activas. Ciérralas manualmente.',
        })
      }
    } catch (error) {
      if (error instanceof CurrentPasswordError) {
        setError('currentPassword', {
          message: 'La contraseña actual es incorrecta',
        })
        return
      }

      toast.error({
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
        className="flex w-full flex-col gap-4 lg:w-2/3"
        noValidate
      >
        <PasswordInput
          id="currentPassword"
          label="Contraseña actual"
          autoComplete="current-password"
          showPassword={showCurrent}
          onToggle={toggleCurrent}
          registration={register('currentPassword')}
          error={errors.currentPassword?.message}
        />

        <div className="relative">
          <PasswordInput
            id="newPassword"
            label="Nueva contraseña"
            autoComplete="new-password"
            showPassword={showNew}
            onToggle={toggleNew}
            registration={register('newPassword')}
            error={errors.newPassword?.message}
            onFocus={() => setShowRequirements(true)}
            onBlur={() => setShowRequirements(false)}
          />
          {showRequirements && (
            <PasswordStrength
              control={control}
              name="newPassword"
              className="static mt-2 border border-secondary-light/20 bg-white dark:border-neutral-light/20 dark:bg-primary-dark"
            />
          )}
        </div>

        <PasswordInput
          id="confirmPassword"
          label="Confirmar nueva contraseña"
          autoComplete="new-password"
          showPassword={showConfirm}
          onToggle={toggleConfirm}
          registration={register('confirmPassword')}
          error={errors.confirmPassword?.message}
        />

        <button
          type="submit"
          disabled={changePassword.isPending}
          className={cn(settingsPrimaryButtonClassName, 'md:ml-auto')}
        >
          {changePassword.isPending ? (
            <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
          ) : (
            <KeyRound size={18} aria-hidden="true" />
          )}
          {changePassword.isPending ? 'Actualizando...' : 'Cambiar contraseña'}
        </button>
      </form>
    </SettingsCard>
  )
}

export default SecuritySection
