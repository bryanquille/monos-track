import { Link } from "@tanstack/react-router"
import { Plus } from "lucide-react"
import UserName from "../../../shared/components/UserName"
import { PageHeader } from "../../../shared/components/ui"
import { formatMonthYear } from "../../../shared/utils/date"

function DashboardHeader() {
  return (
    <header className="flex flex-col gap-6 p-5 md:p-8">
      <UserName />
      <PageHeader
        title="Panel principal"
        description="Revisa tus ingresos, gastos y balance del periodo seleccionado."
        actions={
          <>
            <time className="text-sm text-gray-text dark:text-neutral-light/80">
              {formatMonthYear()}
            </time>
            <Link
              to="/dashboard/movements"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-white transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-primary-dark"
            >
              <Plus size={16} aria-hidden="true" />
              Registrar movimiento
            </Link>
          </>
        }
      />
    </header>
  )
}

export default DashboardHeader
