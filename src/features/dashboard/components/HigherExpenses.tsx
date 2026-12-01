import { ListOrdered, TrendingDown, TrendingUp } from "lucide-react"
import { EmptyState, Money } from "../../../shared/components/ui"
import type { CustomCategory } from "../../../shared/types/categories"
import { getCategoryMeta } from "../../../shared/utils/categories"
import { formatPercentage } from "../../../shared/utils/format"
import type { top5DataTypes } from "../hooks/useHigherExpenses"

interface HigherExpensesPropsTypes {
  top5Data: top5DataTypes[]
  selectedMonth: string
  selectedYear: string
  customCategories?: CustomCategory[]
}

export const HigherExpenses = ({
  top5Data,
  selectedMonth,
  selectedYear,
  customCategories = [],
}: HigherExpensesPropsTypes) => {
  if (selectedYear === "noYearSelected") {
    return (
      <EmptyState
        icon={<ListOrdered size={20} aria-hidden="true" />}
        title="Selecciona un año"
        description="Elige un año para ver tus mayores gastos."
      />
    )
  }

  if (top5Data.length === 0) {
    return (
      <EmptyState
        icon={<ListOrdered size={20} aria-hidden="true" />}
        title="Sin gastos en este periodo"
        description="Registra gastos para ver cuáles pesan más en tu presupuesto."
      />
    )
  }

  const periodLabel = selectedMonth === "nomonthselected" ? "año" : "mes"

  return (
    <section
      aria-labelledby="higher-expenses-title"
      className="flex flex-col gap-4 rounded-xl border border-neutral-light/60 bg-white p-4 md:p-5 dark:border-white/10 dark:bg-tertiary-dark"
    >
      <h2
        id="higher-expenses-title"
        className="text-sm font-medium text-secondary-light dark:text-neutral-dark"
      >
        Mayores gastos
      </h2>
      <ol className="flex flex-col divide-y divide-neutral-light/60 dark:divide-white/10">
        {top5Data.map((item, index) => {
          const meta = getCategoryMeta("expense", item.value, customCategories)
          const difference = item.currentAmount - item.previousAmount
          const percentageDifference =
            item.previousAmount > 0
              ? (difference / item.previousAmount) * 100
              : null
          const increased = difference > 0
          const decreased = difference < 0
          const TrendIcon = increased ? TrendingUp : TrendingDown

          return (
            <article
              key={item.value}
              className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex items-center gap-3">
                <span className="w-5 shrink-0 text-xs font-medium text-gray-text dark:text-neutral-light/60">
                  {index + 1}.
                </span>
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: meta?.color ?? "#64748b",
                    borderColor: meta?.border ?? "#475569",
                  }}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-secondary-light dark:text-neutral-dark">
                  {meta?.label ?? item.value}
                </span>
                <Money value={item.currentAmount} tone="expense" className="text-sm" />
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pl-8 text-xs text-gray-text dark:text-neutral-light/80">
                <span>
                  {periodLabel} anterior:{" "}
                  <Money value={item.previousAmount} tone="muted" className="text-xs" />
                </span>
                {item.previousAmount === 0 ? (
                  <span>Nuevo gasto</span>
                ) : (
                  <span
                    className={
                      increased
                        ? "flex items-center gap-1 text-red-700 dark:text-red-400"
                        : decreased
                          ? "flex items-center gap-1 text-emerald-700 dark:text-emerald-400"
                          : "flex items-center gap-1"
                    }
                  >
                    <TrendIcon size={13} aria-hidden="true" />
                    {formatPercentage(Math.abs(percentageDifference ?? 0))}
                    {increased ? " más" : decreased ? " menos" : " sin cambios"}
                  </span>
                )}
              </div>
            </article>
          )
        })}
      </ol>
    </section>
  )
}
