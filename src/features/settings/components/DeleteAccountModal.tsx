import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, Trash2, X } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from '../../../shared/stores/toastStore'
import Modal from '../../../shared/components/Modal'
import { cn } from '../../../shared/utils/cn'
import { useDeleteAccount } from '../hooks/useDeleteAccount'
import { createDeleteAccountSchema } from '../schemas/settingsSchemas'
import type { DeleteAccountData } from '../types/settingsTypes'
import { getErrorMessage } from '../utils/settingsErrors'
import {
  settingsErrorClassName,
  settingsInputClassName,
  settingsLabelClassName,
  settingsSecondaryButtonClassName,
} from '../utils/settingsStyles'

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
      toast.error({
        title: 'No se pudo eliminar la cuenta',
        description: getErrorMessage(error, 'Inténtalo de nuevo.'),
      })
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      labelledBy="delete-account-title"
      describedBy="delete-account-description"
      className={cn(
        'w-[min(32rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl border',
        'border-red-500/40 bg-white text-secondary-light',
        'dark:border-red-500/30 dark:bg-tertiary-dark dark:text-neutral-dark',
      )}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 p-5" noValidate>
        <header className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-red-500/10 p-2 text-red-600 dark:text-red-400">
              <Trash2 size={22} aria-hidden="true" />
            </span>
            <h2 id="delete-account-title" className="text-xl font-semibold">
              Eliminar cuenta
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-md p-1 opacity-60 hover:opacity-100"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div id="delete-account-description" className="flex flex-col gap-3 text-sm">
          <p>Esta acción es permanente y no se puede deshacer. Se eliminarán:</p>
          <ul className="list-inside list-disc opacity-80">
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

        <div className="flex flex-col gap-1">
          <label htmlFor="confirmation" className={settingsLabelClassName}>
            Frase de confirmación
          </label>
          <input
            id="confirmation"
            type="text"
            autoComplete="off"
            aria-invalid={Boolean(errors.confirmation)}
            aria-describedby={errors.confirmation ? 'confirmation-error' : undefined}
            className={settingsInputClassName}
            {...register('confirmation')}
          />
          {errors.confirmation && (
            <p id="confirmation-error" role="alert" className={settingsErrorClassName}>
              {errors.confirmation.message}
            </p>
          )}
        </div>

        <footer className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={deleteAccount.isPending}
            className={settingsSecondaryButtonClassName}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!matchesPhrase || deleteAccount.isPending}
            className={cn(
              'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-semibold text-white transition-colors',
              'bg-red-600 hover:bg-red-700',
              'disabled:cursor-not-allowed disabled:bg-red-600/50',
            )}
          >
            {deleteAccount.isPending ? (
              <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 size={18} aria-hidden="true" />
            )}
            {deleteAccount.isPending ? 'Eliminando...' : 'Eliminar mi cuenta'}
          </button>
        </footer>
      </form>
    </Modal>
  )
}

export default DeleteAccountModal
