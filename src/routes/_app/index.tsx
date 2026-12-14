import { createFileRoute } from '@tanstack/react-router'
import HomePage from '../../features/home/pages/HomePage'
import { redirectIfAuthenticated } from '../../features/auth/utils/routeGuards'

export const Route = createFileRoute('/_app/')({
  beforeLoad: async () => {
    await redirectIfAuthenticated()
  },
  component: HomePage,
})
