import {
  BanknoteArrowDown,
  BanknoteArrowUp,
  CircleEqual,
  Info,
  TrendingDown,
  TrendingUp,
} from "lucide-react"
import { Money, Surface } from "../../../shared/components/ui"
import type { FinancialCardData } from "../hooks/useFinancialCardsData"
import { useTimeAgo } from "../hooks/useTimeAgo"

interface FinancialCardProps extends FinancialCardData {
  selectedYear: string
}

function FinancialCard({
  cardType,
  title,
  amount,
  diffText,
  trend,
  lastUpdatedDate,
  selectedYear,
}: FinancialCardProps) {
  const updatedDateMessage = useTimeAgo(lastUpdatedDate ?? 0)
  const Icon =
    cardType === "incomes"
      ? BanknoteArrowUp
      : cardType === "expenses"
        ? BanknoteArrowDown
        : Info

  const iconColor =
    cardType === "incomes"
      ? "text-emerald-600 dark:text-emerald-400"
      : cardType === "expenses"
        ? "text-red-600 dark:text-red-400"
        : "text-primary"

  const moneyTone =
    cardType === "incomes" ? "income" : cardType === "expenses" ? "expense" : "default"

  const renderFooter = () => {
    if (selectedYear === "noYearSelected") {
      return (
        <span className="flex items-center gap-2 text-gray-text dark:text-neutral-light/80">
          <Info size={16} aria-hidden="true" />
          Selecciona un año para ver la información
        </span>
      )
    }

    if (cardType === "balance") {
      return (
        <span className="flex items-center gap-2 text-gray-text dark:text-neutral-light/80">
          <Info size={16} aria-hidden="true" />
          Última actualización {updatedDateMessage || "sin movimientos"}
        </span>
      )
    }

    if (!trend || trend === "neutral") {
      return (
        <span className="flex items-center gap-2 text-gray-text dark:text-neutral-light/80">
          <CircleEqual size={16} aria-hidden="true" />
          {diffText ?? "Sin cambios frente al periodo anterior"}
        </span>
      )
    }

    const isPositive = trend === "positive"
    const TrendIcon = isPositive ? TrendingUp : TrendingDown

    return (
      <span
        className={
          isPositive
            ? "flex items-center gap-2 font-medium text-emerald-700 dark:text-emerald-400"
            : "flex items-center gap-2 font-medium text-red-700 dark:text-red-400"
        }
      >
        <TrendIcon size={16} aria-hidden="true" />
        {diffText}
      </span>
    )
  }

  return (
    <Surface className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium text-gray-text dark:text-neutral-light/80">
          {title}
        </h3>
        <Icon size={18} aria-hidden="true" className={iconColor} />
      </div>
      <Money value={amount} tone={moneyTone} className="text-2xl font-semibold" />
      <div className="text-sm">{renderFooter()}</div>
    </Surface>
  )
}

export default FinancialCard
