import {
  ArcElement,
  Chart as ChartJS,
  Legend,
  Tooltip,
  type ChartOptions,
} from "chart.js"
import { PieChart } from "lucide-react"
import { Doughnut } from "react-chartjs-2"
import { EmptyState, Money } from "../../../shared/components/ui"
import { formatCurrency, formatPercentage } from "../../../shared/utils/format"

ChartJS.register(ArcElement, Tooltip, Legend)

interface DoughnutChartPropsTypes {
  labels: string[]
  values: number[]
  colors: string[]
  border: string[]
  selectedYear: string
}

export const DoughnutChart = ({
  labels,
  values,
  colors,
  border,
  selectedYear,
}: DoughnutChartPropsTypes) => {
  if (selectedYear === "noYearSelected") {
    return (
      <EmptyState
        icon={<PieChart size={20} aria-hidden="true" />}
        title="Selecciona un año"
        description="Elige un año para ver los gastos por categoría."
      />
    )
  }

  const totalValue = values.reduce((acc, curr) => acc + curr, 0)

  if (labels.length === 0 || totalValue === 0) {
    return (
      <EmptyState
        icon={<PieChart size={20} aria-hidden="true" />}
        title="Sin gastos por categoría"
        description="Registra gastos en este periodo para ver el desglose."
      />
    )
  }

  const data = {
    labels,
    datasets: [
      {
        label: "Gasto",
        data: values,
        backgroundColor: colors,
        borderColor: border,
        borderWidth: 2,
      },
    ],
  }

  const options: ChartOptions<"doughnut"> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "65%",
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) =>
            `${context.label}: ${formatCurrency(Number(context.raw))}`,
        },
      },
    },
  }

  const legendItems = labels.map((label, index) => ({
    label,
    value: values[index],
    percentage: totalValue > 0 ? (values[index] / totalValue) * 100 : 0,
    color: colors[index],
    border: border[index],
  }))

  return (
    <figure className="flex flex-col gap-5 rounded-xl border border-neutral-light/60 bg-white p-4 md:p-5 dark:border-white/10 dark:bg-tertiary-dark">
      <figcaption className="text-sm font-medium text-secondary-light dark:text-neutral-dark">
        Gastos por categoría
      </figcaption>
      <div
        role="img"
        aria-label="Gráfico de anillo con la distribución de gastos por categoría"
        className="mx-auto h-56 w-full max-w-xs"
      >
        <Doughnut data={data} options={options} />
      </div>
      <ul className="flex flex-col divide-y divide-neutral-light/60 dark:divide-white/10">
        {legendItems.map((item) => (
          <li key={item.label} className="flex items-center gap-3 py-2.5 text-sm">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: item.color, borderColor: item.border }}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1 truncate text-gray-text dark:text-neutral-light/80">
              {item.label}
            </span>
            <Money value={item.value} className="text-sm" />
            <span className="w-16 text-right font-Geist-Mono text-xs tabular-nums text-gray-text dark:text-neutral-light/80">
              {formatPercentage(item.percentage)}
            </span>
          </li>
        ))}
      </ul>
      <table className="sr-only">
        <caption>Gastos por categoría</caption>
        <thead>
          <tr>
            <th scope="col">Categoría</th>
            <th scope="col">Monto</th>
            <th scope="col">Porcentaje</th>
          </tr>
        </thead>
        <tbody>
          {legendItems.map((item) => (
            <tr key={item.label}>
              <th scope="row">{item.label}</th>
              <td>{formatCurrency(item.value)}</td>
              <td>{formatPercentage(item.percentage)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
