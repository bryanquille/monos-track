import { Button, Dialog, Money, Skeleton } from "../../../shared/components/ui"
import { MONEY_METHOD_CATEGORIES } from "../../../shared/constants/constants"
import type { CustomCategory } from "../../../shared/types/categories"
import { getCategoryLabel } from "../../../shared/utils/categories"
import { formatDate, formatTimestamp } from "../../../shared/utils/date"
import { useSignedReceiptUrl } from "../hooks/useSignedReceiptUrl"
import type { FinancialDataListTypes } from "../pages/MovementsRegisterPage"

interface MovementDetailsModalPropsTypes {
  movement: FinancialDataListTypes
  isOpen: boolean
  handleCloseModal: () => void
  customCategories?: CustomCategory[]
}

function MovementDetailsModal({
  movement,
  isOpen,
  handleCloseModal,
  customCategories = [],
}: MovementDetailsModalPropsTypes) {
  const { receiptUrl, isLoadingImage } = useSignedReceiptUrl({
    receiptPath: movement.receipt_path,
    isOpen,
  })

  const categoryLabel = getCategoryLabel(
    movement.movement_type,
    movement.category,
    customCategories,
  )

  const paymentMethodLabel =
    MONEY_METHOD_CATEGORIES.find(
      (method) => method.value === movement.payment_method,
    )?.label ?? movement.payment_method

  return (
    <Dialog
      open={isOpen}
      onClose={handleCloseModal}
      title="Detalle del movimiento"
      description={`${movement.movement_type === "income" ? "Ingreso" : "Gasto"} · ${categoryLabel}`}
      footer={
        <Button variant="secondary" onClick={handleCloseModal}>
          Cerrar
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm text-gray-text dark:text-neutral-light/80">
            Monto
          </span>
          <span className="flex items-baseline gap-1 text-xl font-semibold">
            {movement.movement_type === "income" ? "+" : "−"}
            <Money
              value={movement.amount}
              tone={movement.movement_type === "income" ? "income" : "expense"}
              className="text-xl font-semibold"
            />
          </span>
        </div>

        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div className="flex flex-col gap-0.5">
            <dt className="text-gray-text dark:text-neutral-light/80">Fecha</dt>
            <dd className="font-medium text-secondary-light dark:text-neutral-dark">
              {formatDate(movement.movement_date)}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-gray-text dark:text-neutral-light/80">Método de pago</dt>
            <dd className="font-medium text-secondary-light dark:text-neutral-dark">
              {paymentMethodLabel}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:col-span-2">
            <dt className="text-gray-text dark:text-neutral-light/80">Descripción</dt>
            <dd className="font-medium text-secondary-light dark:text-neutral-dark">
              {movement.description || "Sin descripción"}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:col-span-2">
            <dt className="text-gray-text dark:text-neutral-light/80">Registrado</dt>
            <dd className="text-secondary-light dark:text-neutral-dark">
              {formatTimestamp(movement.created_at)}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium text-secondary-light dark:text-neutral-dark">
            Comprobante
          </h3>
          {movement.receipt_path ? (
            isLoadingImage ? (
              <Skeleton className="h-40 w-full" />
            ) : receiptUrl ? (
              <img
                src={receiptUrl}
                alt="Comprobante del movimiento"
                className="max-h-80 w-full rounded-lg border border-neutral-light/60 object-contain dark:border-white/10"
              />
            ) : (
              <p className="rounded-lg border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-700 dark:text-red-400">
                No se pudo cargar el comprobante.
              </p>
            )
          ) : (
            <p className="rounded-lg border border-dashed border-neutral-light/70 p-4 text-sm text-gray-text dark:border-white/15 dark:text-neutral-light/80">
              Este movimiento no tiene comprobante adjunto.
            </p>
          )}
        </div>
      </div>
    </Dialog>
  )
}

export default MovementDetailsModal
