import type { UseFormRegister } from 'react-hook-form'
import Select from '../../../shared/components/Select'
import { cn } from '../../../shared/utils/cn'

export interface FilterFormValues {
  year: string
  month: string
}

interface DashboardFiltersPropsTypes {
  register: UseFormRegister<FilterFormValues>
  availableYears: string[]
  availableMonths: string[]
}

function DashboardFilters({
  register,
  availableYears,
  availableMonths,
}: DashboardFiltersPropsTypes) {
  return (
    <div className={cn('w-fit mx-auto px-8 py-4 md:mx-[unset] md:ml-auto')}>
      <h2 className={cn('mb-2 text-center font-semibold')}>Filtrar</h2>
      <form className={cn('flex flex-col items-center gap-4 md:flex-row md:gap-6')}>
        <div className={cn('flex items-center gap-1.5')}>
          <label htmlFor="year" className={cn('opacity-70')}>
            Año
          </label>
          <Select
            id="year"
            className={cn('py-1 pl-2 pr-8 border-2 border-gray-500 rounded-md')}
            {...register('year')}
          >
            {availableYears.map((item) => (
              <option key={item} value={item}>
                {item === 'noYearSelected' ? 'Escoger un año' : item}
              </option>
            ))}
          </Select>
        </div>
        <div className={cn('flex items-center gap-1.5')}>
          <label htmlFor="month" className={cn('opacity-70')}>
            Mes
          </label>
          <Select
            id="month"
            className={cn('py-1 pl-2 pr-8 border-2 border-gray-500 rounded-md')}
            {...register('month')}
          >
            {availableMonths.map((month) => (
              <option key={month.toLowerCase()} value={month.toLowerCase()}>
                {month === 'noMonthSelected' ? 'Escoge un mes' : month}
              </option>
            ))}
          </Select>
        </div>
      </form>
    </div>
  )
}

export default DashboardFilters
