import { useDeleteMovement } from '../hooks/useDeleteMovement'
import type { FinancialDataListTypes } from '../types/movementsTypes'
import { cn } from '../../../shared/utils/cn'
import { AlertTriangle, X } from 'lucide-react'
import { formatDateOnly } from '../../../shared/utils/formatDateOnly'
import type { CustomCategory } from '../../settings/types/settingsTypes'
import { getCategoryInfo } from '../../settings/utils/categorySlug'
import Modal from '../../../shared/components/Modal'

interface MovementDeleteModalPropsTypes {
  isOpen: boolean
  onClose: () => void
  movement: FinancialDataListTypes | undefined
  categories: CustomCategory[]
}

function MovementDeleteModal({
  isOpen,
  onClose,
  movement,
  categories,
}: MovementDeleteModalPropsTypes) {
  const { mutate: deleteMovement, isPending } = useDeleteMovement()

  if (!movement) return null

  const handleDelete = () => {
    deleteMovement(
      { id: movement.id, receiptPath: movement.receipt_path },
      {
        onSuccess: () => {
          onClose()
        },
      },
    )
  }

  const categoryInfo = getCategoryInfo(movement.movement_type, movement.category, categories)
  const categoryLabel = categoryInfo.emoji
    ? `${categoryInfo.emoji} ${categoryInfo.label}`
    : categoryInfo.label

  // Format movement date
  const formattedDate = formatDateOnly(movement.movement_date)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="movement-delete-title"
      describedBy="movement-delete-description"
      className={cn(
        'w-[min(20rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl bg-white p-4',
        'shadow-lg shadow-tertiary-light/40 dark:bg-primary-dark dark:shadow-secondary-dark/40',
      )}
    >
      <header className={cn('relative mb-3')}>
        <div className={cn('flex flex-col-reverse justify-center items-center gap-1')}>
          <h2 id="movement-delete-title" className={cn('text-lg text-center font-medium')}>
            Eliminar movimiento
          </h2>
          <AlertTriangle size={38} className={cn('text-red-500')} aria-hidden="true" />
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className={cn(
            'cursor-pointer absolute top-2 right-2 p-1 rounded-full',
            'bg-tertiary-light/25 dark:bg-tertiary-light',
          )}
        >
          <X
            size={18}
            strokeWidth={4}
            className={cn('text-tertiary-light dark:text-neutral-dark')}
          />
        </button>
      </header>
      <main className={cn('flex flex-col justify-center items-center gap-2 mb-3')}>
        <p
          id="movement-delete-description"
          className={cn('text-center text-xl font-semibold text-pretty')}
        >
          ¿Estás seguro de que deseas eliminar este registro?
        </p>
        <div
          className={cn(
            'flex flex-col justify-center items-center gap-0.5 p-3',
            'rounded-xl bg-neutral-light/75 dark:bg-tertiary-dark text-sm',
            'shadow-sm shadow-secondary-light/70 dark:shadow-neutral-dark/70',
          )}
        >
          <span className={cn('font-bold font-Geist-Mono text-lg')}>
            ${movement.amount.toFixed(2)}
          </span>
          <span className={cn('font-semibold')}>
            {movement.movement_type === 'income' ? 'Ingreso' : 'Gasto'}
          </span>
          <span className="max-w-full break-words text-center">Categoría: {categoryLabel}</span>
          <span>Fecha: {formattedDate}</span>
        </div>
        <p className={cn('mt-1 text-sm text-red-500 text-center', 'dark:text-red-400')}>
          Esta acción no se puede deshacer y borrará cualquier comprobante asociado.
        </p>
      </main>
      <footer
        className={cn(
          'py-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-evenly sm:items-center',
        )}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          className={cn(
            'w-full cursor-pointer p-2 sm:w-auto',
            'font-medium text-base sm:text-lg',
            'border-2 border-secondary-light rounded-xl',
            'dark:border-neutral-dark',
          )}
        >
          Cancelar
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={handleDelete}
          className={cn(
            'w-full cursor-pointer p-2 sm:w-auto',
            'font-semibold text-base sm:text-lg',
            'border-2 border-red-500 rounded-xl',
            'bg-red-300 dark:text-primary-dark',
          )}
        >
          {isPending ? 'Eliminando...' : 'Sí, eliminar'}
        </button>
      </footer>
    </Modal>
  )
}

export default MovementDeleteModal
