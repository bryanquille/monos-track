import Navbar from './Navbar'
import HamburguerMenuButton from './HamburguerMenuButton'
import BrandLogo from './BrandLogo'
import BackScreen from './BackScreen'
import { useElementHeight } from '../../hooks/useElementWidthHeight'
import DarkThemeButton from '../../../shared/components/DarkThemeButton'
import { useAuthStore } from '../../../features/auth/store/authStore'
import { LogOut, UserCircle } from 'lucide-react'
import { cn } from '../../utils/cn'
import { useNavigate } from '@tanstack/react-router'
import { useHambMenu } from '../../stores/hambMenuStore'

function Header() {
  const { elementHeight, elementWidth, elementLeftPosition, elementRef } = useElementHeight()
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
          'sticky top-2.5 z-50 w-[95%] max-w-7xl mt-2.5 px-4 py-2 flex justify-between items-center gap-2 rounded-xl bg-white shadow-md shadow-neutral-light/50 inset-ring-1 inset-ring-secondary-light/10 lg:px-8 dark:bg-tertiary-dark dark:text-neutral-dark dark:shadow-lg dark:shadow-primary-dark/80 dark:inset-ring-neutral-light/15',
        )}
      >
        <BrandLogo />
        <div className="grow flex flex-row-reverse justify-evenly items-center">
          <div className="ml-auto flex justify-center items-center gap-4">
            {user ? (
              <>
                <DarkThemeButton className={cn('hidden md:flex')} />
                {/* TODO: Change for profile image */}
                <UserCircle size={28} aria-hidden="true" className={cn('shrink-0')} />
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Cerrar sesión"
                  title="Cerrar sesión"
                  className={cn(
                    'hidden w-full cursor-pointer justify-end items-center gap-1 md:flex',
                  )}
                >
                  <LogOut aria-hidden="true" />
                </button>
              </>
            ) : (
              <DarkThemeButton />
            )}
            <HamburguerMenuButton />
          </div>
          <Navbar
            headerHeight={elementHeight}
            headerWidth={elementWidth}
            headerLeftPosition={elementLeftPosition}
          />
        </div>
      </header>
    </>
  )
}

export default Header
