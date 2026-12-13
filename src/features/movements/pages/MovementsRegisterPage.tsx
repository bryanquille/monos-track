import { RefreshCcw, ShieldCheck } from 'lucide-react'
import { cn } from '../../../shared/utils/cn'
import { useState } from 'react'
import MovementsRegisterForm from '../components/MovementsRegisterForm'
import UserName from '../../../shared/components/UserName'
import { MovementList } from '../components/MovementsList'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../../shared/lib/supabase'
import MovementDetailsModal from '../components/MovementDetailsModal'
import { useReadMovement } from '../hooks/useReadMovement'
import { useEditMovement } from '../hooks/useEditMovement'
import MovementEditModal from '../components/MovementEditModal'
import MovementDeleteModal from '../components/MovementDeleteModal'
import { useDeleteMovementModal } from '../hooks/useDeleteMovementModal'
import { financialDataKeys } from '../../../shared/lib/queryKeys'
import { useAuthStore } from '../../auth/store/authStore'
import { useCustomCategories } from '../../settings/hooks/useCustomCategories'

export interface FinancialDataListTypes {
  amount: number
  category: string
  created_at: string
  description: string
  id: string
  movement_date: string
  movement_type: 'income' | 'expense'
  payment_method: string
  receipt_path: string | null
  user_id: string
}

function MovementsRegisterPage() {
  const [isIncome, setIsIncome] = useState(true)
  const userId = useAuthStore((state) => state.user?.id)

  const {
    data: customCategories = [],
    isPending: isCategoriesPending,
    isError: isCategoriesError,
  } = useCustomCategories(userId)

  // Get data for movements
  const {
    data: movements,
    isPending,
    isError,
    error,
  } = useQuery<FinancialDataListTypes[]>({
    queryKey: financialDataKeys.movements(userId ?? ''),
    enabled: Boolean(userId),
    queryFn: async () => {
      if (!userId) return []

      const { data, error } = await supabase
        .from('movements')
        .select('*')
        .eq('user_id', userId)
        .order('movement_date', { ascending: false })

      if (error) throw new Error(error.message)
      return (data as FinancialDataListTypes[]) ?? []
    },
  })

  // Read movement
  const { isDetailsModalOpen, selectedMovement, handleViewDetails, handleCloseModal } =
    useReadMovement()

  // Edit movement
  const { isEditModalOpen, handleOpenEdit, handleCloseEdit, selectedMovementToEdit } =
    useEditMovement()

  // Delete movement
  const { isDeleteModalOpen, handleOpenDelete, handleCloseDelete, selectedMovementToDelete } =
    useDeleteMovementModal()

  return (
    <>
      {/* Blur screen when a modal is open */}
      <div
        className={cn(
          'absolute top-0 left-0 z-50 w-full h-full backdrop-blur-sm bg-neutral-light/50 dark:bg-tertiary-dark/50',
          isDetailsModalOpen || isEditModalOpen || isDeleteModalOpen ? 'block' : 'hidden',
        )}
      ></div>
      {/* Register Form */}
      <section
        className={cn(
          'w-[95%] max-w-7xl mx-auto mb-6 overflow-hidden border border-neutral-light/50 rounded-xl bg-white dark:shadow-[unset] dark:bg-tertiary-dark dark:text-neutral-dark',
        )}
      >
        <header
          className={cn(
            'p-4 flex flex-col justify-center gap-8 bg-neutral-light/50 dark:bg-secondary-light md:p-8',
          )}
        >
          <UserName />
          <div
            className={cn(
              'flex flex-col justify-center items-center gap-3 md:flex-row md:justify-evenly',
            )}
          >
            <div>
              <h1 className={cn('font-semibold text-xl')}>Registrar Movimiento</h1>
              <p className={cn('text-gray-text dark:text-neutral-dark/70')}>
                Ingresa los detalles de tu nueva operación financiera.
              </p>
            </div>
            <button
              type="button"
              className={cn(
                'relative cursor-pointer py-2 px-4 overflow-hidden grid grid-cols-2 gap-2 rounded-xl bg-neutral-light dark:bg-primary-dark dark:border dark:border-neutral-dark',
              )}
              onClick={() => setIsIncome(!isIncome)}
            >
              <span
                className={cn(
                  'absolute w-1/2 h-full bg-primary transform transition-all duration-200',
                  isIncome ? 'translate-x-full' : '',
                )}
              ></span>
              <span>Ingreso</span>
              <span>Gasto</span>
            </button>
          </div>
        </header>
        <main className={cn('p-4 md:p-8')}>
          <MovementsRegisterForm isIncome={isIncome} categories={customCategories} />
        </main>
        <footer
          className={cn(
            'p-4 grid grid-cols-1 grid-rows-2 gap-4 md:p-8 md:grid-cols-2 md:grid-rows-1',
          )}
        >
          <article
            className={cn(
              'w-full p-4 flex flex-row-reverse justify-end items-center gap-4 rounded-xl bg-neutral-light/50 dark:bg-primary-dark',
            )}
          >
            <div>
              <h3 className={cn('font-semibold')}>Seguridad</h3>
              <p className={cn('text-gray-text dark:text-neutral-dark/70')}>
                Transacción encriptada de extremo a extremo
              </p>
            </div>
            <div className={cn('p-2 rounded-full bg-neutral-light dark:bg-primary/25')}>
              <ShieldCheck size={26} className={cn('text-green-600 dark:text-green-500')} />
            </div>
          </article>
          <article
            className={cn(
              'w-full p-4 flex flex-row-reverse justify-end items-center gap-4 rounded-xl bg-neutral-light/50 dark:bg-primary-dark',
            )}
          >
            <div>
              <h3 className={cn('font-semibold')}>Sincronización</h3>
              <p className={cn('text-gray-text dark:text-neutral-dark/70')}>
                Actualización en tiempo real
              </p>
            </div>
            <div className={cn('p-2 rounded-full bg-neutral-light dark:bg-primary/25')}>
              <RefreshCcw size={26} className={cn('text-primary dark:text-secondary-dark')} />
            </div>
          </article>
        </footer>
      </section>
      {/* Registered movements list */}
      <section
        className={cn(
          'w-[95%] max-w-7xl mx-auto overflow-hidden border border-neutral-light/50 rounded-xl bg-white dark:shadow-[unset] dark:bg-tertiary-dark dark:text-neutral-dark',
        )}
      >
        <header
          className={cn(
            'pt-6 px- flex justify-center items-center bg-neutral-light/50 dark:bg-secondary-light md:p-8',
          )}
        >
          <h2 className={cn('text-4xl')}>Lista de registros</h2>
        </header>
        <main className={cn('p-4 md:p-8')}>
          <MovementList
            movements={movements}
            categories={customCategories}
            isPending={isPending}
            isError={isError}
            error={error}
            onViewDetails={handleViewDetails}
            onEdit={handleOpenEdit}
            onDelete={handleOpenDelete}
          />
        </main>
      </section>
      {/* Render the movement details modal */}
      {selectedMovement && (
        <MovementDetailsModal
          isOpen={isDetailsModalOpen}
          movement={selectedMovement}
          categories={customCategories}
          handleCloseModal={handleCloseModal}
        />
      )}
      {/* Render the edit movement modal */}
      {selectedMovementToEdit && (
        <MovementEditModal
          isOpen={isEditModalOpen}
          onClose={handleCloseEdit}
          movement={selectedMovementToEdit}
          categories={customCategories}
          isCategoriesLoading={isCategoriesPending}
          isCategoriesError={isCategoriesError}
        />
      )}
      {/* Render the delete movement modal */}
      {selectedMovementToDelete && (
        <MovementDeleteModal
          isOpen={isDeleteModalOpen}
          onClose={handleCloseDelete}
          movement={selectedMovementToDelete}
          categories={customCategories}
        />
      )}
    </>
  )
}

export default MovementsRegisterPage
