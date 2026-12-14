import { createFileRoute } from '@tanstack/react-router'
import SettingsPage from '../../../features/settings/pages/SettingsPage'
import { requireAuth } from '../../../features/auth/utils/routeGuards'

export const Route = createFileRoute('/_app/dashboard/settings')({
  beforeLoad: async () => {
    await requireAuth('/dashboard/settings')
  },
  component: SettingsPage,
})
