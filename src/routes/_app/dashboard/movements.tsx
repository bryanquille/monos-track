import { createFileRoute } from '@tanstack/react-router'
import MovementsRegisterPage from '../../../features/movements/pages/MovementsRegisterPage'
import { requireAuth } from '../../../features/auth/utils/routeGuards'

export const Route = createFileRoute('/_app/dashboard/movements')({
  beforeLoad: async () => {
    await requireAuth('/dashboard/movements')
  },
  component: () => <MovementsRegisterPage />,
})
