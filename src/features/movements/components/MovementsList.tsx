import { cn } from '../../../shared/utils/cn'
import { Eye, Edit, Trash2, TriangleAlert } from 'lucide-react'
import type { FinancialDataListTypes } from '../types/movementsTypes'
import { MONEY_METHOD_CATEGORIES } from '../../../shared/constants/constants'
import Loader from '../../../shared/components/Loader'
import type { CustomCategory } from '../../settings/types/settingsTypes'
import { getCategoryInfo } from '../../settings/utils/categorySlug'
import { formatDateOnly } from '../../../shared/utils/formatDateOnly'

interface MovementListProps {
  movements: FinancialDataListTypes[] | undefined
  categories: CustomCategory[]
  totalCount?: number
  isPending?: boolean
  isError?: boolean
  error?: Error | null
  hasNextPage?: boolean
  isFetchingNextPage?: boolean
  loadMoreError?: Error | null
  onLoadMore?: () => void
  onViewDetails: (movement: FinancialDataListTypes) => void
  onEdit: (movement: FinancialDataListTypes) => void
  onDelete: (movement: FinancialDataListTypes) => void
}

export const MovementList = ({
  movements,
  categories,
  totalCount,
  isPending,
  isError,
  error,
  hasNextPage = false,
  isFetchingNextPage = false,
  loadMoreError,
  onLoadMore,
  onViewDetails,
  onEdit,
  onDelete,
}: MovementListProps) => {
  if (isPending) {
    return (
      <div className="w-full p-8 flex justify-center">
        <Loader text="Cargando movimientos..." />
      </div>
    )
  }

  if (isError) {
    return (
      <div
        className="w-full p-8 flex flex-col items-center gap-2 text-center text-red-600 dark:text-red-400"
        role="alert"
      >
        <TriangleAlert size={36} />
        <p className="font-semibold">No se pudieron cargar los movimientos.</p>
        <p className="text-sm">{error?.message ?? 'Intenta recargar la página.'}</p>
      </div>
    )
  }

  if (!movements || movements.length === 0) {
    return (
      <div className="w-full p-8 text-center text-secondary-light/80 dark:text-neutral-dark/80">
        No hay movimientos registrados todavía.
      </div>
    )
  }

  const getActionLabel = (action: string, item: FinancialDataListTypes) => {
    const { label } = getCategoryInfo(item.movement_type, item.category, categories)
    return `${action} ${label} del ${formatDateOnly(item.movement_date)}`
  }

  return (
    <>
      {}
      <div className="w-full space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-2">
          <h3 className="text-lg font-semibold">Historial de Movimientos</h3>
          {typeof totalCount === 'number' && totalCount > 0 && (
            <p className="text-xs text-secondary-light/70 dark:text-neutral-dark/70">
              Mostrando {movements.length} de {totalCount}
            </p>
          )}
        </div>

        {/* MOBILE VIEW: VERTICALLY STACKED CARDS */}
        <div className="block md:hidden space-y-3">
          {movements.map((item) => (
            <div
              key={item.id}
              className={cn(
                'p-4',
                'border border-neutral-light/80 dark:border-neutral-dark/30 rounded-xl',
                'shadow-sm flex flex-col gap-2',
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="min-w-0 break-words font-semibold capitalize text-sm text-secondary-light dark:text-neutral-dark">
                  {(() => {
                    const info = getCategoryInfo(item.movement_type, item.category, categories)
                    return info.emoji ? `${info.emoji} ${info.label}` : info.label
                  })()}
                </span>
                <span
                  className={cn(
                    'shrink-0 font-bold text-base font-Geist-Mono',
                    item.movement_type === 'income'
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400',
                  )}
                >
                  {item.movement_type === 'income' ? '+' : '-'}${item.amount.toFixed(2)}
                </span>
              </div>

              <p className="line-clamp-2 break-words text-xs text-secondary-light/80 dark:text-neutral-dark/80">
                {item.description || 'Sin descripción'}
              </p>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-t-secondary-light/20 pt-2 text-xs text-secondary-light/60 dark:border-t-neutral-dark/20 dark:text-neutral-dark/60">
                <span>Fecha: {formatDateOnly(item.movement_date)}</span>
                <div className="ml-auto flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onViewDetails(item)}
                    aria-label={getActionLabel('Ver detalles de', item)}
                    title="Ver detalles"
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-blue-500 transition-colors hover:bg-blue-50 dark:hover:bg-blue-950/40"
                  >
                    <Eye size={18} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    aria-label={getActionLabel('Editar', item)}
                    title="Editar"
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-yellow-500 transition-colors hover:bg-yellow-50 dark:hover:bg-yellow-950/40"
                  >
                    <Edit size={18} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item)}
                    aria-label={getActionLabel('Eliminar', item)}
                    title="Eliminar"
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-red-500 transition-colors hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <Trash2 size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* TABLET AND DESKTOP VIEW: TRADITIONAL STRUCTURED TABLE */}
        <div className="hidden md:block overflow-x-auto border border-secondary-light/50 dark:border-neutral-dark/40 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-light/40 dark:bg-primary-dark/30 text-xs uppercase font-semibold text-secondary-light dark:text-neutral-dark/80 border-b border-neutral-light/50 dark:border-neutral-dark/30">
                <th className="p-3.5">Fecha</th>
                <th className="p-3.5">Categoría</th>
                <th className="p-3.5">Descripción</th>
                <th className="p-3.5">Método</th>
                <th className="p-3.5">Monto</th>
                <th className="p-3.5 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-light/30 dark:divide-neutral-dark/30 text-sm">
              {movements.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-neutral-light/50 dark:hover:bg-primary-dark/50 transition-colors"
                >
                  <td className="p-3.5 text-secondary-light/70 dark:text-neutral-dark/70">
                    {formatDateOnly(item.movement_date)}
                  </td>
                  <td className="p-3.5 font-medium capitalize">
                    {(() => {
                      const info = getCategoryInfo(item.movement_type, item.category, categories)
                      return info.emoji ? `${info.emoji} ${info.label}` : info.label
                    })()}
                  </td>
                  <td className="p-3.5 text-secondary-light/80 dark:text-neutral-light max-w-xs truncate">
                    {item.description || '-'}
                  </td>
                  <td className="p-3.5 capitalize text-secondary-light/80 dark:text-neutral-light">
                    {MONEY_METHOD_CATEGORIES.find(
                      (metItem) => metItem.value === item.payment_method,
                    )?.label || '-'}
                  </td>
                  <td
                    className={cn(
                      'p-3.5 font-bold',
                      item.movement_type === 'income'
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400',
                    )}
                  >
                    {item.movement_type === 'income' ? '+' : '-'}${item.amount.toFixed(2)}
                  </td>
                  <td className="p-3.5">
                    <div className="flex justify-center items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onViewDetails(item)}
                        aria-label={getActionLabel('Ver detalles de', item)}
                        title="Ver detalles"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-blue-500 transition-colors hover:bg-blue-300 dark:hover:bg-blue-950"
                      >
                        <Eye size={18} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        aria-label={getActionLabel('Editar', item)}
                        title="Editar"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-yellow-500 transition-colors hover:bg-yellow-200 dark:hover:bg-yellow-950"
                      >
                        <Edit size={18} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        aria-label={getActionLabel('Eliminar', item)}
                        title="Eliminar"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-red-500 transition-colors hover:bg-red-300 dark:hover:bg-red-950"
                      >
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Button to load more elements */}
        {(loadMoreError || hasNextPage) && (
          <div className="flex flex-col items-center gap-2 pt-4">
            {loadMoreError && (
              <p role="alert" className="text-center text-sm text-red-600 dark:text-red-400">
                No se pudieron cargar más movimientos. {loadMoreError.message}
              </p>
            )}
            {hasNextPage && (
              <button
                type="button"
                onClick={onLoadMore}
                disabled={isFetchingNextPage}
                className={cn(
                  'px-6 py-2.5 rounded-lg font-medium text-sm transition-colors cursor-pointer',
                  'bg-primary text-white',
                  'border border-blue-600',
                  'hover:opacity-60 disabled:opacity-60 disabled:cursor-not-allowed',
                )}
              >
                {isFetchingNextPage
                  ? 'Cargando más movimientos...'
                  : typeof totalCount === 'number'
                    ? `Cargar más movimientos (${movements.length} de ${totalCount})`
                    : 'Cargar más movimientos'}
              </button>
            )}
          </div>
        )}
      </div>
    </>
  )
}
