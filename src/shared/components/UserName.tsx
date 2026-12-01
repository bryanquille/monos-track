import { useAuthStore } from "../../features/auth/store/authStore"

function UserName() {
  const user = useAuthStore((state) => state.user)

  const firstName = user?.user_metadata?.first_name
  const lastName = user?.user_metadata?.last_name
  const fullName = [firstName, lastName].filter(Boolean).join(' ')

  return (
    <div className="text-center text-pretty">
      <p className="text-sm text-gray-text dark:text-neutral-light/80">Bienvenido,</p>
      <p className="text-2xl font-semibold text-secondary-light dark:text-neutral-dark">
        {fullName || 'usuario'}
      </p>
    </div>
  )
}

export default UserName
