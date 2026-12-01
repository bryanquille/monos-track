import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  type ChartOptions,
} from "chart.js"
import { BarChart3 } from "lucide-react"
import { Bar } from "react-chartjs-2"
import { EmptyState } from "../../../shared/components/ui"
import { useTheme } from "../../../shared/stores/themeStore"
import { formatCurrency } from "../../../shared/utils/format"

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

interface BarsChartPropsTypes {
  labels: string[]
  incomesValues: number[]
  expensesValues: number[]
}

function BarsChart({ labels, incomesValues, expensesValues }: BarsChartPropsTypes) {
  const { isDark } = useTheme()

  if (labels.length === 0) {
    return (
      <EmptyState
        icon={<BarChart3 size={20} aria-hidden="true" />}
        title="Sin movimientos para graficar"
        description="Registra ingresos o gastos en este periodo para ver la comparación."
        className="w-full"
      />
    )
  }

  const textColor = isDark ? "#f5f5f5" : "#0f172a"
  const mutedTextColor = isDark ? "#cbd5e1" : "#475569"
  const gridColor = isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)"

  const data = {
    labels,
    datasets: [
      {
        label: "Ingresos",
        data: incomesValues,
        backgroundColor: isDark ? "#34d399" : "#059669",
        borderRadius: 4,
        maxBarThickness: 32,
      },
      {
        label: "Gastos",
        data: expensesValues,
        backgroundColor: isDark ? "#f87171" : "#dc2626",
        borderRadius: 4,
        maxBarThickness: 32,
      },
    ],
  }

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: "index",
    },
    plugins: {
      legend: {
        position: "top",
        align: "start",
        labels: {
          color: textColor,
          usePointStyle: true,
          boxWidth: 8,
          boxHeight: 8,
          padding: 16,
        },
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            `${context.dataset.label ?? ""}: ${formatCurrency(Number(context.raw))}`,
        },
      },
    },
    scales: {
      x: {
        border: { display: false },
        grid: { display: false },
        ticks: {
          color: mutedTextColor,
          maxRotation: 0,
          autoSkip: true,
          font: { size: 11 },
        },
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: gridColor },
        ticks: {
          color: mutedTextColor,
          font: { size: 11 },
          callback: (value) => formatCurrency(Number(value)),
        },
      },
    },
  }

  return (
    <figure className="flex w-full flex-col gap-4 rounded-xl border border-neutral-light/60 bg-white p-4 md:p-5 dark:border-white/10 dark:bg-tertiary-dark">
      <figcaption className="text-sm font-medium text-secondary-light dark:text-neutral-dark">
        Ingresos vs. gastos
      </figcaption>
      <div
        role="img"
        aria-label="Gráfico de barras comparando ingresos y gastos por periodo"
        className="h-72 w-full md:h-96"
      >
        <Bar data={data} options={options} />
      </div>
      <table className="sr-only">
        <caption>Datos de ingresos y gastos por periodo</caption>
        <thead>
          <tr>
            <th scope="col">Periodo</th>
            <th scope="col">Ingresos</th>
            <th scope="col">Gastos</th>
          </tr>
        </thead>
        <tbody>
          {labels.map((label, index) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{formatCurrency(incomesValues[index])}</td>
              <td>{formatCurrency(expensesValues[index])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

export default BarsChart
