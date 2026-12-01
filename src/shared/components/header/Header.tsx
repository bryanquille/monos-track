import { Link, useNavigate } from "@tanstack/react-router"
import { LogOut, UserCircle } from "lucide-react"
import { useAuthStore } from "../../../features/auth/store/authStore"
import { cn } from "../../utils/cn"
import { useElementHeight } from "../../hooks/useElementWidthHeight"
import { useHambMenu } from "../../stores/hambMenuStore"
import BackScreen from "./BackScreen"
import BrandLogo from "./BrandLogo"
import DarkThemeButton from "../DarkThemeButton"
import HamburguerMenuButton from "./HamburguerMenuButton"
import Navbar from "./Navbar"

function Header() {
  const { elementHeight, elementRef } = useElementHeight()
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
    <>
      <BackScreen />
      <header
        ref={elementRef}
        className={cn(
          'relative z-40 mx-auto mt-3 flex w-[95%] max-w-7xl items-center justify-between gap-4 rounded-xl border px-4 py-2.5 lg:px-6',
          'border-neutral-light/60 bg-white dark:border-white/10 dark:bg-tertiary-dark dark:text-neutral-dark',
        )}
      >
        <BrandLogo />
        <div className="ml-auto flex min-w-0 items-center gap-2">
          <Navbar headerHeight={elementHeight} />
          <div className="flex items-center gap-1.5">
            {user ? (
              <>
                <DarkThemeButton className="hidden md:inline-flex" />
                <Link
                  to="/dashboard/settings"
                  aria-label="Abrir configuración del perfil"
                  className="hidden rounded-lg p-1.5 text-gray-text transition-colors hover:bg-slate-100 hover:text-secondary-light md:inline-flex dark:text-neutral-light/80 dark:hover:bg-white/5 dark:hover:text-neutral-dark"
                >
                  <UserCircle size={24} aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Cerrar sesión"
                  title="Cerrar sesión"
                  className="hidden size-9 items-center justify-center rounded-lg text-gray-text transition-colors hover:bg-slate-100 hover:text-secondary-light md:inline-flex dark:text-neutral-light/80 dark:hover:bg-white/5 dark:hover:text-neutral-dark"
                >
                  <LogOut size={19} aria-hidden="true" />
                </button>
              </>
            ) : (
              <DarkThemeButton />
            )}
            <HamburguerMenuButton />
          </div>
        </div>
      </header>
    </>
  )
}

export default Header
