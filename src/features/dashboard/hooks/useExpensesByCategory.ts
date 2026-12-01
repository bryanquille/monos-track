import { useMemo } from "react"
import { MONTH_NAMES } from "../../../shared/constants/constants"
import type { CustomCategory } from "../../../shared/types/categories"
import { getAvailableCategories } from "../../../shared/utils/categories"
import type { FinancialDataTypes } from "../types/dashboardTypes"

interface UseExpensesByCategoryPropsTypes {
  financialData: FinancialDataTypes[]
  selectedYear: string
  selectedMonth: string
  customCategories?: CustomCategory[]
}

export const useExpensesByCategory = ({
  financialData,
  selectedYear,
  selectedMonth,
  customCategories = [],
}: UseExpensesByCategoryPropsTypes) => {
  return useMemo(() => {
    if (selectedYear === 'noYearSelected') {
      return { labels: [], data: [], colors: [], border: [] }
    }

    const monthIndex = MONTH_NAMES.findIndex(
      (month) => month.toLowerCase() === selectedMonth.toLowerCase(),
    )
    const selectedMonthNumber = monthIndex + 1
    const isYearView = selectedMonth === 'nomonthselected'

    const expensesData = financialData.filter((item) => {
      if (item.movement_type !== 'expense') return false
      if (item.movement_date.slice(0, 4) !== selectedYear) return false
      if (isYearView) return true
      return Number(item.movement_date.slice(5, 7)) === selectedMonthNumber
    })

    const totalsByCategory = expensesData.reduce<Record<string, number>>((acc, item) => {
      acc[item.category] = (acc[item.category] ?? 0) + item.amount
      return acc
    }, {})

    const categoryOptions = getAvailableCategories('expense', customCategories)
    const metaByValue = new Map(categoryOptions.map((category) => [category.value, category]))

    const entries = Object.entries(totalsByCategory).sort(([, a], [, b]) => b - a)

    return {
      labels: entries.map(([category]) => metaByValue.get(category)?.label ?? category),
      data: entries.map(([, amount]) => amount),
      colors: entries.map(
        ([category]) => metaByValue.get(category)?.color ?? '#64748b',
      ),
      border: entries.map(
        ([category]) => metaByValue.get(category)?.border ?? '#475569',
      ),
    }
  }, [financialData, selectedYear, selectedMonth, customCategories])
}
