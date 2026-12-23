import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, Mail, Save, UserCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from '../../../shared/stores/toastStore'
import { cn } from '../../../shared/utils/cn'
import { useAuthStore } from '../../auth/store/authStore'
import { useUpdateProfile } from '../hooks/useUpdateProfile'
import { profileSchema } from '../schemas/settingsSchemas'
import type { ProfileFormData } from '../types/settingsTypes'
import { getErrorMessage } from '../utils/settingsErrors'
import {
  settingsErrorClassName,
  settingsHelperClassName,
  settingsInputClassName,
  settingsLabelClassName,
  settingsPrimaryButtonClassName,
} from '../utils/settingsStyles'
import SettingsCard from './SettingsCard'

function ProfileSection() {
  const user = useAuthStore((state) => state.user)
  const updateProfile = useUpdateProfile()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      first_name: user?.user_metadata.first_name ?? '',
      last_name: user?.user_metadata.last_name ?? '',
    },
  })

  const onSubmit = async (data: ProfileFormData) => {
    try {
      const updatedUser = await updateProfile.mutateAsync(data)
      reset({
        first_name: updatedUser.user_metadata.first_name ?? '',
        last_name: updatedUser.user_metadata.last_name ?? '',
      })
      toast.success({
        title: 'Perfil actualizado',
        description: 'Tus datos se guardaron correctamente.',
      })
    } catch (error) {
      toast.error({
        title: 'No se pudo actualizar el perfil',
        description: getErrorMessage(error, 'Inténtalo de nuevo.'),
      })
    }
  }

  return (
    <SettingsCard
      title="Información personal"
      description="Actualiza tu nombre y apellido. El email de acceso no se puede cambiar aquí."
      icon={UserCircle}
    >
      <div
        className={cn(
          'w-full flex flex-col items-center gap-6',
          'md:flex-row md:items-start md:gap-10',
        )}
      >
        <div
          className={cn(
            'w-32 h-32 shrink-0 flex justify-center items-center rounded-full',
            'bg-white/60 text-primary dark:bg-primary-dark/40',
            'md:w-40 md:h-40',
          )}
        >
          <UserCircle size={96} strokeWidth={1.2} aria-hidden="true" />
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full flex flex-col gap-4 lg:w-3/4"
          noValidate
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="first_name" className={settingsLabelClassName}>
                Nombre
              </label>
              <input
                id="first_name"
                type="text"
                autoComplete="given-name"
                aria-invalid={Boolean(errors.first_name)}
                aria-describedby={errors.first_name ? 'first_name-error' : undefined}
                className={settingsInputClassName}
                {...register('first_name')}
              />
              {errors.first_name && (
                <p id="first_name-error" role="alert" className={settingsErrorClassName}>
                  {errors.first_name.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="last_name" className={settingsLabelClassName}>
                Apellido
              </label>
              <input
                id="last_name"
                type="text"
                autoComplete="family-name"
                aria-invalid={Boolean(errors.last_name)}
                aria-describedby={errors.last_name ? 'last_name-error' : undefined}
                className={settingsInputClassName}
                {...register('last_name')}
              />
              {errors.last_name && (
                <p id="last_name-error" role="alert" className={settingsErrorClassName}>
                  {errors.last_name.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="email" className={settingsLabelClassName}>
              Correo electrónico
            </label>
            <div className="relative">
              <Mail
                size={18}
                aria-hidden="true"
                className="absolute top-1/2 left-4 -translate-y-1/2 opacity-50"
              />
              <input
                id="email"
                type="email"
                value={user?.email ?? ''}
                readOnly
                aria-readonly="true"
                aria-describedby="email-help"
                className={cn(settingsInputClassName, 'pl-11')}
              />
            </div>
            <p id="email-help" className={settingsHelperClassName}>
              El email se usa para iniciar sesión y no se puede cambiar aquí.
            </p>
          </div>

          <button
            type="submit"
            disabled={updateProfile.isPending}
            className={cn(settingsPrimaryButtonClassName, 'md:ml-auto')}
          >
            {updateProfile.isPending ? (
              <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
            ) : (
              <Save size={18} aria-hidden="true" />
            )}
            {updateProfile.isPending ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </form>
      </div>
    </SettingsCard>
  )
}

export default ProfileSection
