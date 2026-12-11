import { useMemo } from 'react'
import type { FinancialDataTypes } from '../types/dashboardTypes'
import { MONTH_NAMES } from '../../../shared/constants/constants'

type dataOrganizedByYearTypes = Record<string, FinancialDataTypes[] | undefined>
type dataOrganizedByYearAndMonthTypes = Record<
  string,
  Record<string, FinancialDataTypes[] | undefined> | undefined
>
type dataByMonthTypes = Record<string, FinancialDataTypes[] | undefined>

export interface top5DataTypes {
  value: string
  currentAmount: number
  previousAmount: number
}

interface useHigherExpensesProps {
  financialData: FinancialDataTypes[] | undefined
  selectedYear: string
  selectedMonth: string
}

const calculateExpensesByCategory = (data: FinancialDataTypes[]) => {
  return data.reduce(
    (acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount
      return acc
    },
    {} as Record<string, number>,
  )
}

const getTopFive = (currentData: Record<string, number>, previousData: Record<string, number>) => {
  if (Object.keys(currentData).length === 0) return []

  return Object.entries(currentData)
    .map(([category, currentAmount]) => {
      const previousAmount = previousData[category] ?? 0
      return {
        value: category,
        currentAmount,
        previousAmount,
      }
    })
    .sort((a, b) => b.currentAmount - a.currentAmount)
    .slice(0, 5)
}

export const useHigherExpenses = ({
  financialData,
  selectedYear,
  selectedMonth,
}: useHigherExpensesProps) => {
  const top5Data = useMemo<top5DataTypes[]>(() => {
    if (selectedYear === 'noYearSelected') return []

    const sourceData = financialData ?? []
    const availableYearsInData = Array.from(
      new Set(sourceData.map((item) => item.movement_date.slice(0, 4))),
    )
    const expensesData = sourceData.filter((item) => item.movement_type === 'expense')
    const dataOrganizedByYear: dataOrganizedByYearTypes = availableYearsInData.reduce(
      (acc, year) => {
        acc[year] = expensesData.filter((data) => data.movement_date.slice(0, 4) === year)
        return acc
      },
      {} as dataOrganizedByYearTypes,
    )

    const dataOrganizedByYearAndMonth: dataOrganizedByYearAndMonthTypes = Object.entries(
      dataOrganizedByYear,
    ).reduce((acc, [year, data]) => {
      const monthsInYear = Array.from(
        new Set((data ?? []).map((item) => item.movement_date.slice(5, 7))),
      )
      const dataByMonth: dataByMonthTypes = monthsInYear.reduce((monthAcc, month) => {
        monthAcc[month] = (data ?? []).filter((item) => item.movement_date.slice(5, 7) === month)
        return monthAcc
      }, {} as dataByMonthTypes)
      acc[year] = dataByMonth
      return acc
    }, {} as dataOrganizedByYearAndMonthTypes)

    if (selectedMonth === 'nomonthselected') {
      const previousSelectedYearData = dataOrganizedByYear[String(Number(selectedYear) - 1)] ?? []
      const currentSelectedYearData = dataOrganizedByYear[selectedYear] ?? []

      return getTopFive(
        calculateExpensesByCategory(currentSelectedYearData),
        calculateExpensesByCategory(previousSelectedYearData),
      )
    }

    const selectedMonthIndex = MONTH_NAMES.indexOf(
      selectedMonth.slice(0, 1).toUpperCase() + selectedMonth.slice(1),
    )
    if (selectedMonthIndex < 0) return []

    const currentMonthKey = String(selectedMonthIndex + 1).padStart(2, '0')
    const previousSelectedMonthData =
      selectedMonthIndex === 0
        ? (dataOrganizedByYearAndMonth[String(Number(selectedYear) - 1)]?.['12'] ?? [])
        : (dataOrganizedByYearAndMonth[selectedYear]?.[
            String(selectedMonthIndex).padStart(2, '0')
          ] ?? [])
    const currentSelectedMonthData =
      dataOrganizedByYearAndMonth[selectedYear]?.[currentMonthKey] ?? []

    return getTopFive(
      calculateExpensesByCategory(currentSelectedMonthData),
      calculateExpensesByCategory(previousSelectedMonthData),
    )
  }, [financialData, selectedMonth, selectedYear])

  return { top5Data }
}
