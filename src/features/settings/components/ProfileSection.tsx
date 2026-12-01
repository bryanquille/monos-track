import { zodResolver } from '@hookform/resolvers/zod'
import { Save, UserCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { sileo } from 'sileo'
import { Button, Field, Input } from '../../../shared/components/ui'
import { useAuthStore } from '../../auth/store/authStore'
import { useUpdateProfile } from '../hooks/useUpdateProfile'
import { profileSchema } from '../schemas/settingsSchemas'
import type { ProfileFormData } from '../types/settingsTypes'
import { getErrorMessage } from '../utils/settingsErrors'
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
      sileo.success({
        title: 'Perfil actualizado',
        description: 'Tus datos se guardaron correctamente.',
      })
    } catch (error) {
      sileo.error({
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
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex w-full flex-col gap-4"
        noValidate
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field id="first_name" label="Nombre" error={errors.first_name?.message} required>
            {({ id, ...control }) => (
              <Input
                id={id}
                type="text"
                autoComplete="given-name"
                {...register('first_name')}
                {...control}
              />
            )}
          </Field>

          <Field id="last_name" label="Apellido" error={errors.last_name?.message} required>
            {({ id, ...control }) => (
              <Input
                id={id}
                type="text"
                autoComplete="family-name"
                {...register('last_name')}
                {...control}
              />
            )}
          </Field>
        </div>

        <Field
          id="email"
          label="Correo electrónico"
          hint="El email se usa para iniciar sesión y no se puede cambiar aquí."
        >
          {({ id, ...control }) => (
            <Input
              id={id}
              type="email"
              value={user?.email ?? ''}
              readOnly
              className="bg-slate-50 dark:bg-white/5"
              {...control}
            />
          )}
        </Field>

        <Button
          type="submit"
          isLoading={updateProfile.isPending}
          leftIcon={<Save size={18} aria-hidden="true" />}
          className="w-full md:ml-auto md:w-auto"
        >
          {updateProfile.isPending ? 'Guardando...' : 'Guardar cambios'}
        </Button>
      </form>
    </SettingsCard>
  )
}

export default ProfileSection
