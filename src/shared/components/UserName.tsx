import { useAuthStore } from '../../features/auth/store/authStore'
import { cn } from '../utils/cn'

function UserName() {
  const user = useAuthStore((state) => state.user)

  const fullName = [user?.user_metadata?.first_name, user?.user_metadata?.last_name]
    .filter(Boolean)
    .join(' ')

  return (
    <p className={cn('text-3xl font-semibold text-center text-pretty dark:text-neutral-dark')}>
      <span className={cn('opacity-70')}>Bienvenido,</span> {fullName || 'Invitado'}
    </p>
  )
}

export default UserName
