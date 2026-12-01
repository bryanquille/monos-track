import { useMemo } from "react"
import { MONTH_NAMES } from "../../../shared/constants/constants"
import type { CustomCategory } from "../../../shared/types/categories"
import type { FinancialDataTypes } from "../types/dashboardTypes"

export interface top5DataTypes {
  value: string
  currentAmount: number
  previousAmount: number
}

interface useHigherExpensesProps {
  financialData: FinancialDataTypes[] | undefined
  selectedYear: string
  selectedMonth: string
  customCategories?: CustomCategory[]
}

const groupByCategory = (data: FinancialDataTypes[]) =>
  data.reduce<Record<string, number>>((acc, item) => {
    acc[item.category] = (acc[item.category] ?? 0) + item.amount
    return acc
  }, {})

const getTopFive = (
  currentData: Record<string, number>,
  previousData: Record<string, number>,
): top5DataTypes[] =>
  Object.entries(currentData)
    .map(([value, currentAmount]) => ({
      value,
      currentAmount,
      previousAmount: previousData[value] ?? 0,
    }))
    .sort((a, b) => b.currentAmount - a.currentAmount)
    .slice(0, 5)

export const useHigherExpenses = ({
  financialData,
  selectedYear,
  selectedMonth,
}: useHigherExpensesProps) => {
  return useMemo(() => {
    if (!financialData || selectedYear === 'noYearSelected') {
      return { top5Data: [] as top5DataTypes[] }
    }

    const monthIndex = MONTH_NAMES.findIndex(
      (month) => month.toLowerCase() === selectedMonth.toLowerCase(),
    )
    const isYearView = selectedMonth === 'nomonthselected'
    const currentMonthNumber = monthIndex + 1

    const currentData = financialData.filter((item) => {
      if (item.movement_type !== 'expense') return false
      if (item.movement_date.slice(0, 4) !== selectedYear) return false
      if (isYearView) return true
      return Number(item.movement_date.slice(5, 7)) === currentMonthNumber
    })

    let previousData: FinancialDataTypes[] = []

    if (isYearView) {
      previousData = financialData.filter(
        (item) =>
          item.movement_type === 'expense' &&
          item.movement_date.slice(0, 4) === String(Number(selectedYear) - 1),
      )
    } else if (currentMonthNumber === 1) {
      previousData = financialData.filter(
        (item) =>
          item.movement_type === 'expense' &&
          item.movement_date.slice(0, 4) === String(Number(selectedYear) - 1) &&
          item.movement_date.slice(5, 7) === '12',
      )
    } else {
      previousData = financialData.filter(
        (item) =>
          item.movement_type === 'expense' &&
          item.movement_date.slice(0, 4) === selectedYear &&
          Number(item.movement_date.slice(5, 7)) === currentMonthNumber - 1,
      )
    }

    return {
      top5Data: getTopFive(
        groupByCategory(currentData),
        groupByCategory(previousData),
      ),
    }
  }, [financialData, selectedYear, selectedMonth])
}
