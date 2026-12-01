import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { useAuthStore } from "../../auth/store/authStore"
import {
  ErrorState,
  PageHeader,
  Skeleton,
} from "../../../shared/components/ui"
import UserName from "../../../shared/components/UserName"
import { useCustomCategories } from "../../../shared/hooks/useCustomCategories"
import { supabase } from "../../../shared/lib/supabase"
import { cn } from "../../../shared/utils/cn"
import MovementDeleteModal from "../components/MovementDeleteModal"
import MovementDetailsModal from "../components/MovementDetailsModal"
import MovementEditModal from "../components/MovementEditModal"
import MovementsRegisterForm from "../components/MovementsRegisterForm"
import { MovementList } from "../components/MovementsList"
import { useDeleteMovementModal } from "../hooks/useDeleteMovementModal"
import { useEditMovement } from "../hooks/useEditMovement"
import { useReadMovement } from "../hooks/useReadMovement"

export interface FinancialDataListTypes {
  amount: number
  category: string
  created_at: string
  description: string
  id: string
  movement_date: string
  movement_type: "income" | "expense"
  payment_method: string
  receipt_path: string
  user_id: string
}

function MovementsRegisterPage() {
  const [isIncome, setIsIncome] = useState(true)
  const user = useAuthStore((state) => state.user)
  const { data: customCategories = [] } = useCustomCategories(user?.id)

  const {
    data: movements,
    isPending,
    isError,
    refetch,
  } = useQuery<FinancialDataListTypes[]>({
    queryKey: ["financial-data", "movements"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("movements")
        .select("*")
        .order("movement_date", { ascending: false })

      if (error) throw new Error(error.message)
      return (data as FinancialDataListTypes[]) ?? []
    },
  })

  const {
    isDetailsModalOpen,
    selectedMovement,
    handleViewDetails,
    handleCloseModal,
  } = useReadMovement()

  const {
    isEditModalOpen,
    handleOpenEdit,
    handleCloseEdit,
    selectedMovementToEdit,
  } = useEditMovement()

  const {
    isDeleteModalOpen,
    handleOpenDelete,
    handleCloseDelete,
    selectedMovementToDelete,
  } = useDeleteMovementModal()

  return (
    <>
      <section className="mx-auto mb-6 w-[95%] max-w-7xl overflow-hidden rounded-xl border border-neutral-light/60 bg-white dark:border-white/10 dark:bg-tertiary-dark dark:text-neutral-dark">
        <header className="flex flex-col gap-6 p-5 md:p-8">
          <UserName />
          <PageHeader
            title="Registrar movimiento"
            description="Añade un ingreso o gasto con su fecha, categoría y comprobante."
            actions={
              <div
                role="group"
                aria-label="Tipo de movimiento"
                className="inline-flex w-fit rounded-lg border border-neutral-light/60 bg-blue-50/60 p-1 dark:border-white/10 dark:bg-white/[0.03]"
              >
                <button
                  type="button"
                  aria-pressed={isIncome}
                  onClick={() => setIsIncome(true)}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                    isIncome
                      ? "bg-primary text-white"
                      : "text-gray-text hover:text-secondary-light dark:text-neutral-light/80 dark:hover:text-neutral-dark",
                  )}
                >
                  Ingreso
                </button>
                <button
                  type="button"
                  aria-pressed={!isIncome}
                  onClick={() => setIsIncome(false)}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                    !isIncome
                      ? "bg-primary text-white"
                      : "text-gray-text hover:text-secondary-light dark:text-neutral-light/80 dark:hover:text-neutral-dark",
                  )}
                >
                  Gasto
                </button>
              </div>
            }
          />
        </header>
        <main className="p-5 md:p-8">
          <MovementsRegisterForm
            isIncome={isIncome}
            customCategories={customCategories}
          />
        </main>
      </section>

      <section className="mx-auto mb-6 w-[95%] max-w-7xl overflow-hidden rounded-xl border border-neutral-light/60 bg-white dark:border-white/10 dark:bg-tertiary-dark dark:text-neutral-dark">
        <header className="p-5 md:p-8">
          <PageHeader
            title="Historial"
            description="Consulta, edita o elimina los movimientos registrados."
            actions={
              <span className="text-sm text-gray-text dark:text-neutral-light/80">
                {movements?.length ?? 0} registros
              </span>
            }
          />
        </header>
        <main className="p-5 md:p-8">
          {isPending ? (
            <div className="flex flex-col gap-3">
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className="h-20 w-full" />
              ))}
            </div>
          ) : isError ? (
            <ErrorState onRetry={() => void refetch()} />
          ) : (
            <MovementList
              movements={movements}
              onViewDetails={handleViewDetails}
              onEdit={handleOpenEdit}
              onDelete={handleOpenDelete}
              customCategories={customCategories}
            />
          )}
        </main>
      </section>

      {selectedMovement && (
        <MovementDetailsModal
          isOpen={isDetailsModalOpen}
          movement={selectedMovement}
          handleCloseModal={handleCloseModal}
          customCategories={customCategories}
        />
      )}
      {selectedMovementToEdit && (
        <MovementEditModal
          isOpen={isEditModalOpen}
          onClose={handleCloseEdit}
          movement={selectedMovementToEdit}
          customCategories={customCategories}
        />
      )}
      {selectedMovementToDelete && (
        <MovementDeleteModal
          isOpen={isDeleteModalOpen}
          onClose={handleCloseDelete}
          movement={selectedMovementToDelete}
          customCategories={customCategories}
        />
      )}
    </>
  )
}

export default MovementsRegisterPage
