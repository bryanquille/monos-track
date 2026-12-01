import { Edit, Eye, History, Trash2 } from "lucide-react"
import { useState } from "react"
import { Button, EmptyState, IconButton, Money } from "../../../shared/components/ui"
import { MONEY_METHOD_CATEGORIES } from "../../../shared/constants/constants"
import type { CustomCategory } from "../../../shared/types/categories"
import { getCategoryLabel } from "../../../shared/utils/categories"
import { formatDate } from "../../../shared/utils/date"
import type { FinancialDataListTypes } from "../pages/MovementsRegisterPage"

interface MovementListProps {
  movements: FinancialDataListTypes[] | undefined
  onViewDetails: (movement: FinancialDataListTypes) => void
  onEdit: (movement: FinancialDataListTypes) => void
  onDelete: (movement: FinancialDataListTypes) => void
  customCategories?: CustomCategory[]
}

const getPaymentMethodLabel = (value: string) =>
  MONEY_METHOD_CATEGORIES.find((method) => method.value === value)?.label ?? value

export const MovementList = ({
  movements,
  onViewDetails,
  onEdit,
  onDelete,
  customCategories = [],
}: MovementListProps) => {
  const [visibleCount, setVisibleCount] = useState(10)

  if (!movements || movements.length === 0) {
    return (
      <EmptyState
        icon={<History size={20} aria-hidden="true" />}
        title="Sin movimientos registrados"
        description="Cuando registres un ingreso o gasto aparecerá aquí."
      />
    )
  }

  const visibleMovements = movements.slice(0, visibleCount)
  const hasMoreItems = visibleCount < movements.length

  return (
    <div className="flex w-full flex-col gap-4">
      <h3 className="text-lg font-semibold text-secondary-light dark:text-neutral-dark">
        Historial de movimientos
      </h3>

      <div className="flex flex-col gap-3 md:hidden">
        {visibleMovements.map((item) => (
          <article
            key={item.id}
            className="flex flex-col gap-2 rounded-lg border border-neutral-light/60 p-4 dark:border-white/10"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium text-secondary-light dark:text-neutral-dark">
                  {getCategoryLabel(
                    item.movement_type,
                    item.category,
                    customCategories,
                  )}
                </span>
                <span className="text-xs text-gray-text dark:text-neutral-light/80">
                  {formatDate(item.movement_date)}
                </span>
              </div>
              <span
                className={
                  item.movement_type === "income"
                    ? "flex shrink-0 items-baseline gap-0.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400"
                    : "flex shrink-0 items-baseline gap-0.5 text-sm font-semibold text-red-700 dark:text-red-400"
                }
              >
                {item.movement_type === "income" ? "+" : "−"}
                <Money
                  value={item.amount}
                  tone={item.movement_type === "income" ? "income" : "expense"}
                  className="text-sm font-semibold"
                />
              </span>
            </div>
            <p className="line-clamp-2 text-xs text-gray-text dark:text-neutral-light/80">
              {item.description || "Sin descripción"}
            </p>
            <div className="flex items-center justify-between border-t border-neutral-light/60 pt-2 dark:border-white/10">
              <span className="text-xs text-gray-text dark:text-neutral-light/80">
                {getPaymentMethodLabel(item.payment_method)}
              </span>
              <div className="flex items-center gap-1">
                <IconButton
                  label="Ver detalles"
                  icon={<Eye size={16} aria-hidden="true" />}
                  onClick={() => onViewDetails(item)}
                />
                <IconButton
                  label="Editar movimiento"
                  icon={<Edit size={16} aria-hidden="true" />}
                  onClick={() => onEdit(item)}
                />
                <IconButton
                  label="Eliminar movimiento"
                  icon={<Trash2 size={16} aria-hidden="true" />}
                  onClick={() => onDelete(item)}
                  className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                />
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="hidden overflow-x-auto rounded-lg border border-neutral-light/60 md:block dark:border-white/10">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-light/60 text-xs font-medium tracking-wide text-gray-text uppercase dark:border-white/10 dark:text-neutral-light/70">
              <th className="p-3.5">Fecha</th>
              <th className="p-3.5">Categoría</th>
              <th className="p-3.5">Descripción</th>
              <th className="p-3.5">Método</th>
              <th className="p-3.5 text-right">Monto</th>
              <th className="p-3.5 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-light/60 dark:divide-white/10">
            {visibleMovements.map((item) => (
              <tr
                key={item.id}
                className="transition-colors hover:bg-blue-50/60 dark:hover:bg-white/[0.03]"
              >
                <td className="p-3.5 text-gray-text dark:text-neutral-light/80">
                  {formatDate(item.movement_date)}
                </td>
                <td className="p-3.5 font-medium text-secondary-light dark:text-neutral-dark">
                  {getCategoryLabel(
                    item.movement_type,
                    item.category,
                    customCategories,
                  )}
                </td>
                <td className="max-w-xs truncate p-3.5 text-gray-text dark:text-neutral-light/80">
                  {item.description || "—"}
                </td>
                <td className="p-3.5 text-gray-text dark:text-neutral-light/80">
                  {getPaymentMethodLabel(item.payment_method)}
                </td>
                <td
                  className={
                    item.movement_type === "income"
                      ? "p-3.5 text-right font-semibold text-emerald-700 dark:text-emerald-400"
                      : "p-3.5 text-right font-semibold text-red-700 dark:text-red-400"
                  }
                >
                  <span className="inline-flex items-baseline gap-0.5">
                    {item.movement_type === "income" ? "+" : "−"}
                    <Money
                      value={item.amount}
                      tone={item.movement_type === "income" ? "income" : "expense"}
                      className="font-semibold"
                    />
                  </span>
                </td>
                <td className="p-3.5">
                  <div className="flex items-center justify-center gap-1">
                    <IconButton
                      label="Ver detalles"
                      icon={<Eye size={17} aria-hidden="true" />}
                      onClick={() => onViewDetails(item)}
                    />
                    <IconButton
                      label="Editar movimiento"
                      icon={<Edit size={17} aria-hidden="true" />}
                      onClick={() => onEdit(item)}
                    />
                    <IconButton
                      label="Eliminar movimiento"
                      icon={<Trash2 size={17} aria-hidden="true" />}
                      onClick={() => onDelete(item)}
                      className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {hasMoreItems && (
        <div className="flex justify-center pt-2">
          <Button variant="secondary" size="sm" onClick={() => setVisibleCount((prev) => prev + 10)}>
            Cargar más ({Math.min(visibleCount, movements.length)} de {movements.length})
          </Button>
        </div>
      )}
    </div>
  )
}
