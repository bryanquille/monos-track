import type { UseFormRegister } from "react-hook-form"
import { Field, Select } from "../../../shared/components/ui"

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
    <section
      aria-labelledby="dashboard-filters-title"
      className="border-y border-neutral-light/60 px-5 py-4 md:px-8 dark:border-white/10"
    >
      <h2
        id="dashboard-filters-title"
        className="mb-3 text-sm font-medium text-secondary-light dark:text-neutral-dark"
      >
        Filtrar periodo
      </h2>
      <form className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <Field id="year" label="Año" className="w-full sm:w-40">
          {(fieldProps) => (
            <Select {...fieldProps} {...register("year")}>
              {availableYears.map((year) => (
                <option key={year} value={year}>
                  {year === "noYearSelected" ? "Escoger un año" : year}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="month" label="Mes" className="w-full sm:w-48">
          {(fieldProps) => (
            <Select {...fieldProps} {...register("month")}>
              {availableMonths.map((month) => (
                <option key={month} value={month.toLowerCase()}>
                  {month === "noMonthSelected" ? "Escoge un mes" : month}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </form>
    </section>
  )
}

export default DashboardFilters
