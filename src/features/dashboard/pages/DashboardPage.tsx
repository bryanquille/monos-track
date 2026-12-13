import { useAuthStore } from '../../auth/store/authStore'
import { cn } from '../../../shared/utils/cn'
import FinancialCard from '../components/FinancialCard'
import DashboardHeader from '../components/DashboardHeader'
import FullScreenLoader from '../../../shared/components/FullScreenLoader'
import { useFinancialCardsData } from '../hooks/useFinancialCardsData'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../../shared/lib/supabase'
import BarsChart from '../components/BarsChart'
import { useIncomesVsExpenses } from '../hooks/useIncomesVsExpenses'
import type { FinancialDataTypes } from '../types/dashboardTypes'
import { DoughnutChart } from '../components/DoughnutChart'
import { useExpensesByCategory } from '../hooks/useExpensesByCategory'
import { HigherExpenses } from '../components/HigherExpenses'
import { useHigherExpenses } from '../hooks/useHigherExpenses'
import DashboardFilters from '../components/DashboardFilters'
import { useDashboardFilters } from '../hooks/useDashboardFilters'
import { financialDataKeys } from '../../../shared/lib/queryKeys'
import { useCustomCategories } from '../../settings/hooks/useCustomCategories'
import Loader from '../../../shared/components/Loader'
import { TriangleAlert } from 'lucide-react'

function DashboardPage() {
  const userId = useAuthStore((state) => state.user?.id)
  const { data: customCategories = [] } = useCustomCategories(userId)

  // Get the financial data for processing in dashboard elements
  const {
    data: financialData,
    isPending: isFinancialDataPending,
    isError: isFinancialDataError,
    refetch: refetchFinancialData,
  } = useQuery<FinancialDataTypes[]>({
    queryKey: financialDataKeys.dashboard(userId ?? ''),
    enabled: Boolean(userId),
    queryFn: async () => {
      if (!userId) return []

      const { data, error } = await supabase
        .from('movements')
        .select('movement_type, amount, movement_date, created_at, category')
        .eq('user_id', userId)

      if (error) throw new Error(error.message)
      return data as FinancialDataTypes[]
    },
  })

  // Data for managing filters
  const {
    currentYear,
    currentMonth,
    register,
    selectedYear,
    selectedMonth,
    availableYears,
    availableMonths,
  } = useDashboardFilters({ financialData: financialData ?? [] })

  // Data for financial cards - summary information
  const financialCardsData = useFinancialCardsData({
    selectedYear,
    selectedMonth,
    financialData: financialData ?? [],
  })

  // Data for incomes vs expenses chart bars
  const { labels, incomesValues, expensesValues } = useIncomesVsExpenses({
    selectedMonth,
    selectedYear,
    currentYear,
    currentMonth,
    financialData: financialData ?? [],
  })

  // Data for expenses by category donut chart
  const chartData = useExpensesByCategory({
    financialData: financialData ?? [],
    selectedYear,
    selectedMonth,
    categories: customCategories,
  })

  // Data for higher expenses by category
  const { top5Data } = useHigherExpenses({
    financialData: financialData ?? [],
    selectedYear,
    selectedMonth,
  })

  // Getting the loading state from auth store
  const isLoading = useAuthStore((state) => state.isLoading)
  if (isLoading) return <FullScreenLoader text="Cargando aplicación..." />

  return (
    <section
      className={cn(
        'w-[95%] max-w-7xl mx-auto overflow-hidden border border-neutral-light/50 rounded-xl bg-white dark:shadow-[unset] dark:bg-tertiary-dark dark:text-neutral-dark',
      )}
    >
      <DashboardHeader />
      <main>
        {isFinancialDataPending ? (
          <div className="grid min-h-80 place-items-center p-8">
            <Loader text="Cargando tus finanzas..." />
          </div>
        ) : isFinancialDataError ? (
          <div
            role="alert"
            className={cn(
              'm-4 flex flex-col items-center gap-3 rounded-xl border border-red-500/30 p-8 text-center',
              'bg-red-500/5 text-red-700 dark:text-red-300',
            )}
          >
            <TriangleAlert size={36} aria-hidden="true" />
            <h2 className="text-lg font-semibold">No pudimos cargar tus finanzas</h2>
            <p className="max-w-md text-sm opacity-80">
              Revisa tu conexión e inténtalo de nuevo. Tus movimientos no se han perdido.
            </p>
            <button
              type="button"
              onClick={() => refetchFinancialData()}
              className="cursor-pointer rounded-lg border border-red-500/50 px-4 py-2 font-medium transition-colors hover:bg-red-500/10"
            >
              Reintentar
            </button>
          </div>
        ) : (
          <>
            {/* Filters */}
            <DashboardFilters
              register={register}
              availableYears={availableYears}
              availableMonths={availableMonths}
            />
            {/* Financial cards */}
            <div
              className={cn(
                'p-4 grid grid-cols-1 gap-3 items-center md:grid-cols-2 lg:grid-cols-3',
              )}
            >
              {financialCardsData.map((item) => (
                <FinancialCard
                  key={item.cardType}
                  cardType={item.cardType}
                  title={item.title}
                  amount={item.amount}
                  iconBg={item.iconBg}
                  iconColor={item.iconColor}
                  diffText={item.diffText}
                  trend={item.trend}
                  lastUpdatedDate={item.lastUpdatedDate}
                  selectedYear={selectedYear}
                />
              ))}
            </div>
            {/* Charts */}
            {/* Bar Chart: Incomes vs Expenses */}
            <div
              className={cn(
                'w-full p-4 grid grid-cols-1 place-items-center dark:text-neutral-dark',
              )}
            >
              <BarsChart
                labels={labels}
                incomesValues={incomesValues}
                expensesValues={expensesValues}
              />
            </div>
            <div className={cn('p-4 grid grid-cols-1 gap-3 md:grid-cols-2')}>
              {/* Doughnut Chart: Expenses by category */}
              <DoughnutChart
                values={chartData.data}
                labels={chartData.labels}
                colors={chartData.colors}
                border={chartData.border}
                selectedYear={selectedYear}
              />
              {/* Highest Expenses by category */}
              <HigherExpenses
                top5Data={top5Data}
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
                categories={customCategories}
              />
            </div>
          </>
        )}
      </main>
    </section>
  )
}

export default DashboardPage
