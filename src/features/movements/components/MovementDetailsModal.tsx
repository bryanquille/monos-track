import { MONEY_METHOD_CATEGORIES, MONTH_NAMES } from '../../../shared/constants/constants'
import {
  BanknoteArrowDown,
  BanknoteArrowUp,
  Calendar,
  Clock,
  CreditCard,
  MessageSquareText,
  X,
} from 'lucide-react'
import type { FinancialDataListTypes } from '../types/movementsTypes'
import { useSignedReceiptUrl } from '../hooks/useSignedReceiptUrl'
import { cn } from '../../../shared/utils/cn'
import type { CustomCategory } from '../../settings/types/settingsTypes'
import { getCategoryInfo } from '../../settings/utils/categorySlug'
import Modal from '../../../shared/components/Modal'
import { formatDateOnly } from '../../../shared/utils/formatDateOnly'

interface MovementDetailsModalPropsTypes {
  movement: FinancialDataListTypes
  isOpen: boolean
  categories: CustomCategory[]
  handleCloseModal: () => void
}

function MovementDetailsModal({
  movement,
  isOpen,
  categories,
  handleCloseModal,
}: MovementDetailsModalPropsTypes) {
  const receiptPath = movement.receipt_path
  const { receiptUrl, isLoadingImage } = useSignedReceiptUrl({
    receiptPath,
    isOpen,
  })

  // Search the category
  const categoryInfo = getCategoryInfo(movement.movement_type, movement.category, categories)
  const categoryLabel = categoryInfo.emoji
    ? `${categoryInfo.emoji} ${categoryInfo.label}`
    : categoryInfo.label

  const paymentMethodLabel =
    MONEY_METHOD_CATEGORIES.find((method) => method.value === movement.payment_method)?.label ||
    movement.payment_method

  // Format creating date
  const createdDate = new Date(movement.created_at)
  const formattedDay = String(createdDate.getDate()).padStart(2, '0')
  const formattedMonth = MONTH_NAMES[createdDate.getMonth()]
  const formattedYear = createdDate.getFullYear()

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCloseModal}
      labelledBy="movement-details-title"
      className={cn(
        'w-full h-dvh max-w-140 overflow-y-auto bg-white p-4 sm:p-6',
        'shadow-lg shadow-tertiary-light/40 dark:bg-primary-dark dark:shadow-secondary-dark/40',
        'md:h-auto md:max-h-[calc(100dvh-2rem)] md:rounded-2xl',
      )}
    >
      <header className={cn('pb-4 mb-8 flex flex-col gap-6 border-b border-neutral-light')}>
        <div className={cn('relative')}>
          <h2 id="movement-details-title" className={cn('font-semibold text-center text-xl')}>
            Detalle del movimiento
          </h2>
          <button
            type="button"
            aria-label="Cerrar detalle del movimiento"
            className={cn(
              'cursor-pointer absolute top-0 right-0 p-1 bg-tertiary-light/25 rounded-full',
              'dark:bg-tertiary-light',
            )}
            onClick={handleCloseModal}
          >
            <X
              size={18}
              strokeWidth={4}
              className={cn('text-tertiary-light dark:text-neutral-dark')}
            />
          </button>
        </div>
        <div
          className={cn(
            'flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4',
          )}
        >
          <div className="flex min-w-0 items-start gap-2.5">
            {movement?.movement_type === 'income' ? (
              <div className={cn('p-2 rounded-full shrink-0 grid place-items-center bg-green-100')}>
                <BanknoteArrowUp size={36} className={cn('text-green-600')} />
              </div>
            ) : (
              <div className={cn('p-2 rounded-full grid place-items-center bg-red-100')}>
                <BanknoteArrowDown size={36} className={cn('text-red-500')} />
              </div>
            )}
            <div className="min-w-0">
              <p
                className={cn(
                  'w-fit mb-1 px-3 py-1.5 rounded-xl font-semibold',
                  movement.movement_type === 'income'
                    ? 'bg-green-100 text-green-600'
                    : 'bg-red-100 text-red-500',
                )}
              >
                {movement?.movement_type === 'income' ? 'Ingreso' : 'Gasto'}
              </p>
              <p className={cn('font-semibold break-words')}>{categoryLabel}</p>
            </div>
          </div>
          <p className={cn('shrink-0 font-Geist-Mono font-bold text-2xl sm:text-3xl')}>
            ${movement.amount.toFixed(2)}
          </p>
        </div>
      </header>
      <main className={cn('flex flex-col gap-4', 'md:flex-row md:justify-between')}>
        <div className="min-w-0">
          <div className={cn('mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1')}>
            <div className={cn('flex items-start gap-2')}>
              <div className={cn('shrink-0 rounded-lg bg-secondary-dark/30 p-2')}>
                <Calendar className={cn('text-primary')} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h4
                  className={cn(
                    'uppercase font-semibold text-xs text-gray-text',
                    'dark:text-neutral-light',
                  )}
                >
                  Fecha del movimiento:
                </h4>
                <p className={cn('font-medium')}>{formatDateOnly(movement.movement_date)}</p>
              </div>
            </div>
            <div className={cn('flex items-start gap-2')}>
              <div className={cn('shrink-0 rounded-lg bg-secondary-dark/30 p-2')}>
                <CreditCard className={cn('text-primary')} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h4
                  className={cn(
                    'uppercase font-semibold text-xs text-gray-text',
                    'dark:text-neutral-light',
                  )}
                >
                  Método de pago:
                </h4>
                <p className={cn('font-medium break-words')}>{paymentMethodLabel}</p>
              </div>
            </div>
          </div>
          <div className={cn('flex items-start gap-2')}>
            <div className={cn('shrink-0 rounded-lg bg-secondary-dark/30 p-2')}>
              <MessageSquareText className={cn('text-primary')} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h4
                className={cn(
                  'uppercase font-semibold text-xs text-gray-text',
                  'dark:text-neutral-light',
                )}
              >
                Descripción:
              </h4>
              <p className={cn('font-medium break-words')}>
                {movement.description?.trim() || 'Sin descripción'}
              </p>
            </div>
          </div>
        </div>
        {movement.receipt_path ? (
          <div
            className={cn(
              'w-full rounded-xl overflow-hidden border border-neutral-light/30 bg-neutral-light/10 flex items-center justify-center md:max-w-70',
            )}
          >
            {isLoadingImage ? (
              <p
                className={cn(
                  'p-4 text-sm text-gray-text animate-pulse',
                  'dark:text-neutral-light',
                )}
              >
                Cargando archivo...
              </p>
            ) : receiptUrl ? (
              <img
                src={receiptUrl}
                alt="Recibo bancario seguro"
                className={cn('w-full h-full object-contain')}
              />
            ) : (
              <p className={cn('p-4 text-sm text-center text-red-500')}>
                No se pudo cargar el recibo.
              </p>
            )}
          </div>
        ) : (
          <p
            className={cn(
              'p-4 rounded-2xl bg-tertiary-light/40',
              'text-sm text-center text-secondary-light italic',
              'dark:text-neutral-dark/60 dark:bg-tertiary-dark',
            )}
          >
            No hay recibo adjunto para este movimiento.
          </p>
        )}
      </main>
      <footer className={cn('p-2 mt-4 border-t border-neutral-light')}>
        <div className={cn('flex items-center gap-2')}>
          <Clock className="shrink-0" aria-hidden="true" />
          <p>
            Registrado el <span>{formattedDay}</span> de <span>{formattedMonth}</span> del{' '}
            <span>{formattedYear}</span>
          </p>
        </div>
      </footer>
    </Modal>
  )
}

export default MovementDetailsModal
