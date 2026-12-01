import { Link, useNavigate } from "@tanstack/react-router"
import { LogOut } from "lucide-react"
import type { CSSProperties } from "react"
import { cn } from "../../utils/cn"
import { useHambMenu } from "../../stores/hambMenuStore"
import LoginButton from "../../../features/auth/components/LoginButton"
import RegisterButton from "../../../features/auth/components/RegisterButton"
import { useAuthStore } from "../../../features/auth/store/authStore"
import DarkThemeButton from "../DarkThemeButton"

interface NavbarProps {
  headerHeight: number
}

const navLinkClasses =
  "rounded-md text-sm font-medium text-gray-text transition-colors hover:text-secondary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 dark:text-neutral-light/80 dark:hover:text-neutral-dark"

function Navbar({ headerHeight }: NavbarProps) {
  const isHambMenuOpen = useHambMenu((state) => state.isHambMenuOpen)
  const closeHambMenu = useHambMenu((state) => state.closeHambMenu)
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()

  const handleLogout = async () => {
    closeHambMenu()
    await logout()
    navigate({ to: '/' })
  }

  return (
    <nav
      id="main-navigation"
      aria-label="Navegación principal"
      style={{ top: `${headerHeight + 24}px` } as CSSProperties}
      className={cn(
        'fixed right-3 left-3 z-50 flex flex-col gap-4 rounded-xl border border-neutral-light/60 bg-white p-4 shadow-lg transition-all duration-200',
        'dark:border-white/10 dark:bg-tertiary-dark',
        'md:static md:inset-auto md:z-auto md:ml-auto md:w-auto md:translate-x-0 md:border-0 md:bg-transparent md:p-0 md:opacity-100 md:shadow-none md:visible dark:md:bg-transparent',
        isHambMenuOpen
          ? 'visible translate-x-0 opacity-100'
          : 'invisible translate-x-[110%] opacity-0 md:visible md:translate-x-0 md:opacity-100',
      )}
    >
      {user ? (
        <>
          <div className="flex items-center justify-between md:hidden">
            <span className="text-xs font-medium tracking-wide text-gray-text uppercase dark:text-neutral-light/70">
              Menú
            </span>
            <DarkThemeButton />
          </div>
          <ul className="flex flex-col gap-1 md:flex-row md:items-center md:gap-2">
            <li>
              <Link
                to="/dashboard"
                onClick={closeHambMenu}
                className={cn(navLinkClasses, 'block px-2 py-2 md:py-1.5')}
                activeProps={{ className: 'text-primary dark:text-primary' }}
              >
                Panel principal
              </Link>
            </li>
            <li>
              <Link
                to="/dashboard/movements"
                onClick={closeHambMenu}
                className={cn(navLinkClasses, 'block px-2 py-2 md:py-1.5')}
                activeProps={{ className: 'text-primary dark:text-primary' }}
              >
                Movimientos
              </Link>
            </li>
            <li>
              <Link
                to="/dashboard/settings"
                onClick={closeHambMenu}
                className={cn(navLinkClasses, 'block px-2 py-2 md:py-1.5')}
                activeProps={{ className: 'text-primary dark:text-primary' }}
              >
                Perfil
              </Link>
            </li>
          </ul>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-md px-2 py-2 text-sm font-medium text-gray-text transition-colors hover:text-secondary-light focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none md:hidden dark:text-neutral-light/80 dark:hover:text-neutral-dark"
          >
            <LogOut size={17} aria-hidden="true" />
            Cerrar sesión
          </button>
        </>
      ) : (
        <ul className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
          <li>
            <LoginButton
              handleClick={closeHambMenu}
              className={cn(navLinkClasses, 'block px-2 py-2 md:py-1.5')}
            />
          </li>
          <li>
            <RegisterButton
              handleClick={closeHambMenu}
              className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-3.5 text-sm font-medium text-white transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-primary-dark"
            />
          </li>
        </ul>
      )}
    </nav>
  )
}

export default Navbar
