import { createFileRoute } from '@tanstack/react-router'
import DashboardPage from '../../../features/dashboard/pages/DashboardPage'
import { requireAuth } from '../../../features/auth/utils/routeGuards'

export const Route = createFileRoute('/_app/dashboard/')({
  beforeLoad: async () => {
    await requireAuth('/dashboard')
  },
  component: DashboardPage,
})
