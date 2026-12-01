import { zodResolver } from '@hookform/resolvers/zod'
import { Trash2 } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { sileo } from 'sileo'
import { Button, Dialog, Field, Input } from '../../../shared/components/ui'
import { useDeleteAccount } from '../hooks/useDeleteAccount'
import { createDeleteAccountSchema } from '../schemas/settingsSchemas'
import type { DeleteAccountData } from '../types/settingsTypes'
import { getErrorMessage } from '../utils/settingsErrors'

interface DeleteAccountModalProps {
  email: string
  onClose: () => void
}

function DeleteAccountModal({ email, onClose }: DeleteAccountModalProps) {
  const phrase = `ELIMINAR MI CUENTA ${email}`
  const deleteAccount = useDeleteAccount()

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<DeleteAccountData>({
    resolver: zodResolver(createDeleteAccountSchema(phrase)),
    defaultValues: { confirmation: '' },
  })

  const watchedConfirmation = useWatch({ control, name: 'confirmation' })
  const confirmation = typeof watchedConfirmation === 'string' ? watchedConfirmation : ''
  const matchesPhrase = confirmation.trim() === phrase

  const onSubmit = async (data: DeleteAccountData) => {
    try {
      await deleteAccount.mutateAsync(data.confirmation)
    } catch (error) {
      sileo.error({
        title: 'No se pudo eliminar la cuenta',
        description: getErrorMessage(error, 'Inténtalo de nuevo.'),
      })
    }
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title="Eliminar cuenta"
      description="Esta acción es permanente y no se puede deshacer."
      className="max-w-lg"
      footer={
        <>
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={deleteAccount.isPending}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="delete-account-form"
            variant="danger"
            isLoading={deleteAccount.isPending}
            disabled={!matchesPhrase}
            leftIcon={<Trash2 size={18} aria-hidden="true" />}
          >
            {deleteAccount.isPending ? 'Eliminando...' : 'Eliminar mi cuenta'}
          </Button>
        </>
      }
    >
      <form
        id="delete-account-form"
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
        noValidate
      >
        <div className="flex flex-col gap-3 text-sm">
          <p>Se eliminarán permanentemente:</p>
          <ul className="list-inside list-disc text-gray-text dark:text-neutral-light/80">
            <li>Todos tus movimientos.</li>
            <li>Todos los recibos guardados.</li>
            <li>Tus categorías personalizadas y preferencias.</li>
            <li>Tu cuenta y tu acceso a Monos Track.</li>
          </ul>
          <p>Para confirmar, escribe exactamente la siguiente frase:</p>
          <code className="block overflow-x-auto rounded-lg bg-red-500/10 px-3 py-2 font-Geist-Mono text-xs text-red-700 dark:text-red-300">
            {phrase}
          </code>
        </div>

        <Field
          id="confirmation"
          label="Frase de confirmación"
          error={errors.confirmation?.message}
          required
        >
          {({ id, ...control }) => (
            <Input
              id={id}
              type="text"
              autoComplete="off"
              autoFocus
              {...register('confirmation')}
              {...control}
            />
          )}
        </Field>
      </form>
    </Dialog>
  )
}

export default DeleteAccountModal
