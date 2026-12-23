import { AlertCircleIcon, ChartPie, ThumbsUp, TriangleAlert } from 'lucide-react'
import { cn } from '../../../shared/utils/cn'
import type { top5DataTypes } from '../hooks/useHigherExpenses'
import { getCategoryInfo } from '../../settings/utils/categorySlug'
import type { CustomCategory } from '../../settings/types/settingsTypes'

interface HigherExpensesPropsTypes {
  top5Data: top5DataTypes[]
  selectedMonth: string
  selectedYear: string
  categories: CustomCategory[]
}

export const HigherExpenses = ({
  top5Data,
  selectedMonth,
  selectedYear,
  categories,
}: HigherExpensesPropsTypes) => {
  if (selectedYear === 'noYearSelected') {
    return (
      <article
        className={cn(
          'w-full min-w-0 p-4 flex flex-col items-center gap-4 rounded-2xl bg-neutral-light/20',
        )}
      >
        <h2 className={cn('pb-0.5 font-semibold text-xl')}>Top 5 - Mayores Gastos</h2>
        <AlertCircleIcon size={40} aria-hidden="true" />
        <p className={cn('text-lg text-center')}>Selecciona un año para ver los mayores gastos.</p>
      </article>
    )
  }

  if (top5Data.length === 0) {
    return (
      <article
        className={cn(
          'w-full min-w-0 p-4 flex flex-col items-center gap-4 rounded-2xl bg-neutral-light/20',
        )}
      >
        <h2 className={cn('pb-0.5 font-semibold text-xl')}>Top 5 - Mayores Gastos</h2>
        <ChartPie size={40} aria-hidden="true" />
        <p className={cn('text-lg text-center')}>
          No hay gastos registrados en el periodo seleccionado.
        </p>
      </article>
    )
  }

  return (
    <article
      className={cn(
        'w-full min-w-0 p-4 flex flex-col items-center gap-4 rounded-2xl bg-neutral-light/20',
      )}
    >
      <h2 className={cn('pb-0.5 font-semibold text-xl')}>Top 5 - Mayores Gastos</h2>
      <div className={cn('flex w-full min-w-0 flex-col gap-4 md:gap-6')}>
        {top5Data.map((item) => {
          const info = getCategoryInfo('expense', item.value, categories)
          const emoji = info.emoji ?? '📦'
          const label = info.label

          return (
            <div
              key={item.value}
              className={cn(
                'w-full min-w-0 p-4 flex flex-col gap-2.5 rounded-lg',
                ' shadow-md shadow-neutral-light dark:shadow-neutral-dark/40',
              )}
            >
              <div
                className={cn(
                  'flex flex-wrap justify-between items-center gap-x-4 gap-y-2 md:gap-x-6 lg:gap-x-8',
                )}
              >
                <div className={cn('flex min-w-0 items-center gap-1.5')}>
                  <span className={cn('shrink-0 text-4xl')}>{emoji}</span>
                  <p className={cn('min-w-0 break-words font-medium')}>{label}</p>
                </div>
                <p className={cn('shrink-0 text-lg font-semibold')}>
                  $<span className={cn('font-Geist-Mono')}>{item.currentAmount.toFixed(2)}</span>
                </p>
              </div>
              <div className={cn('flex min-w-0 items-start justify-end gap-3 text-sm')}>
                <span className={cn('shrink-0')}>
                  {100 - (item.previousAmount * 100) / item.currentAmount > 0 ? (
                    <TriangleAlert
                      size={30}
                      className={cn('text-yellow-600 dark:text-yellow-400')}
                      aria-hidden="true"
                    />
                  ) : (
                    <ThumbsUp
                      size={30}
                      className={cn('text-green-600 dark:text-green-400')}
                      aria-hidden="true"
                    />
                  )}
                </span>
                <div
                  className={cn(
                    'min-w-0 text-right break-words',
                    `${
                      100 - (item.previousAmount * 100) / item.currentAmount >= 0
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-green-600 dark:text-green-400'
                    }`,
                  )}
                >
                  <p>
                    Gasto&nbsp;
                    <span>{selectedMonth === 'nomonthselected' ? 'año' : 'mes'}</span>&nbsp;
                    anterior:&nbsp;
                    <span className={cn('font-Geist-Mono')}>${item.previousAmount.toFixed(2)}</span>
                  </p>
                  {item.previousAmount === 0 ? (
                    <p>Nuevo gasto</p>
                  ) : (
                    <p>
                      El gasto&nbsp;
                      <span>
                        {(item.currentAmount - item.previousAmount) / item.previousAmount > 0
                          ? 'aumentó'
                          : (item.currentAmount - item.previousAmount) / item.previousAmount < 0
                            ? 'disminuyó'
                            : 'se mantuvo'}
                        :
                      </span>
                      &nbsp;
                      <span className={cn('font-Geist-Mono')}>
                        {Math.abs(
                          ((item.currentAmount - item.previousAmount) / item.previousAmount) * 100,
                        ).toFixed(2)}
                        %
                      </span>
                      &nbsp;
                    </p>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </article>
  )
}
