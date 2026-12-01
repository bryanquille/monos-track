import { AlertTriangle } from "lucide-react"
import { Button, Dialog, Money } from "../../../shared/components/ui"
import type { CustomCategory } from "../../../shared/types/categories"
import { getCategoryLabel } from "../../../shared/utils/categories"
import { formatDate } from "../../../shared/utils/date"
import { useDeleteMovement } from "../hooks/useDeleteMovement"
import type { FinancialDataListTypes } from "../pages/MovementsRegisterPage"

interface MovementDeleteModalPropsTypes {
  isOpen: boolean
  onClose: () => void
  movement: FinancialDataListTypes | undefined
  customCategories?: CustomCategory[]
}

function MovementDeleteModal({
  isOpen,
  onClose,
  movement,
  customCategories = [],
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

  const categoryLabel = getCategoryLabel(
    movement.movement_type,
    movement.category,
    customCategories,
  )

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title="Eliminar movimiento"
      description="Esta acción no se puede deshacer."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isPending}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={handleDelete} isLoading={isPending}>
            Eliminar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/5 p-3">
          <AlertTriangle
            size={20}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-red-600 dark:text-red-400"
          />
          <p className="text-sm text-secondary-light dark:text-neutral-dark">
            ¿Seguro que quieres eliminar este movimiento? También se borrará el
            comprobante asociado.
          </p>
        </div>
        <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
          <div className="flex flex-col gap-0.5">
            <dt className="text-gray-text dark:text-neutral-light/80">Monto</dt>
            <dd>
              <Money
                value={movement.amount}
                tone={movement.movement_type === "income" ? "income" : "expense"}
                className="font-semibold"
              />
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-gray-text dark:text-neutral-light/80">Tipo</dt>
            <dd className="font-medium text-secondary-light dark:text-neutral-dark">
              {movement.movement_type === "income" ? "Ingreso" : "Gasto"}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-gray-text dark:text-neutral-light/80">Categoría</dt>
            <dd className="font-medium text-secondary-light dark:text-neutral-dark">
              {categoryLabel}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-gray-text dark:text-neutral-light/80">Fecha</dt>
            <dd className="font-medium text-secondary-light dark:text-neutral-dark">
              {formatDate(movement.movement_date)}
            </dd>
          </div>
        </dl>
      </div>
    </Dialog>
  )
}

export default MovementDeleteModal
