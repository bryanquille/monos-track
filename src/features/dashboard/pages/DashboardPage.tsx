import { useQuery } from "@tanstack/react-query"
import { useAuthStore } from "../../auth/store/authStore"
import { supabase } from "../../../shared/lib/supabase"
import { useCustomCategories } from "../../../shared/hooks/useCustomCategories"
import {
  ErrorState,
  Skeleton,
} from "../../../shared/components/ui"
import BarsChart from "../components/BarsChart"
import DashboardFilters from "../components/DashboardFilters"
import DashboardHeader from "../components/DashboardHeader"
import { DoughnutChart } from "../components/DoughnutChart"
import FinancialCard from "../components/FinancialCard"
import { HigherExpenses } from "../components/HigherExpenses"
import { useDashboardFilters } from "../hooks/useDashboardFilters"
import { useExpensesByCategory } from "../hooks/useExpensesByCategory"
import { useFinancialCardsData } from "../hooks/useFinancialCardsData"
import { useHigherExpenses } from "../hooks/useHigherExpenses"
import { useIncomesVsExpenses } from "../hooks/useIncomesVsExpenses"
import type { FinancialDataTypes } from "../types/dashboardTypes"

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} className="h-32 w-full" />
        ))}
      </div>
      <Skeleton className="h-80 w-full" />
      <div className="grid gap-3 md:grid-cols-2">
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    </div>
  )
}

function DashboardPage() {
  const user = useAuthStore((state) => state.user)
  const authIsLoading = useAuthStore((state) => state.isLoading)
  const { data: customCategories = [] } = useCustomCategories(user?.id)

  const {
    data: financialData = [],
    isPending,
    isError,
    refetch,
  } = useQuery<FinancialDataTypes[]>({
    queryKey: ["financial-data", "dashboard"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("movements")
        .select("movement_type, amount, movement_date, created_at, category")

      if (error) throw new Error(error.message)
      return data as FinancialDataTypes[]
    },
  })

  const {
    currentYear,
    currentMonth,
    register,
    selectedYear,
    selectedMonth,
    availableYears,
    availableMonths,
  } = useDashboardFilters({ financialData })

  const financialCardsData = useFinancialCardsData({
    selectedYear,
    selectedMonth,
    financialData,
  })

  const { labels, incomesValues, expensesValues } = useIncomesVsExpenses({
    selectedMonth,
    selectedYear,
    currentYear,
    currentMonth,
    financialData,
  })

  const chartData = useExpensesByCategory({
    financialData,
    selectedYear,
    selectedMonth,
    customCategories,
  })

  const { top5Data } = useHigherExpenses({
    financialData,
    selectedYear,
    selectedMonth,
  })

  if (authIsLoading) {
    return <DashboardSkeleton />
  }

  return (
    <section className="mx-auto mb-6 w-[95%] max-w-7xl overflow-hidden rounded-xl border border-neutral-light/60 bg-white dark:border-white/10 dark:bg-tertiary-dark dark:text-neutral-dark">
      <DashboardHeader />
      <DashboardFilters
        register={register}
        availableYears={availableYears}
        availableMonths={availableMonths}
      />
      {isPending ? (
        <DashboardSkeleton />
      ) : isError ? (
        <div className="p-5">
          <ErrorState onRetry={() => void refetch()} />
        </div>
      ) : (
        <main>
          <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2 md:p-5 lg:grid-cols-3">
            {financialCardsData.map((item) => (
              <FinancialCard
                key={item.cardType}
                cardType={item.cardType}
                title={item.title}
                amount={item.amount}
                diffText={item.diffText}
                trend={item.trend}
                lastUpdatedDate={item.lastUpdatedDate}
                selectedYear={selectedYear}
              />
            ))}
          </div>
          <div className="px-4 pb-4 md:px-5 md:pb-5">
            <BarsChart
              labels={labels}
              incomesValues={incomesValues}
              expensesValues={expensesValues}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 px-4 pb-4 md:grid-cols-2 md:px-5 md:pb-5">
            <DoughnutChart
              values={chartData.data}
              labels={chartData.labels}
              colors={chartData.colors}
              border={chartData.border}
              selectedYear={selectedYear}
            />
            <HigherExpenses
              top5Data={top5Data}
              selectedMonth={selectedMonth}
              selectedYear={selectedYear}
              customCategories={customCategories}
            />
          </div>
        </main>
      )}
    </section>
  )
}

export default DashboardPage
