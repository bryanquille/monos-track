import { useEffect } from 'react'
import { useHambMenu } from '../../stores/hambMenuStore'
import { cn } from '../../utils/cn'

function HamburguerMenuButton() {
  const isHambMenuOpen = useHambMenu((state) => state.isHambMenuOpen)
  const toggleHambMenu = useHambMenu((state) => state.toggleHambMenu)
  const closeHambMenu = useHambMenu((state) => state.closeHambMenu)

  useEffect(() => {
    if (isHambMenuOpen) {
      document.body.classList.add('no-scroll')
    } else {
      document.body.classList.remove('no-scroll')
    }

    return () => {
      document.body.classList.remove('no-scroll')
    }
  }, [isHambMenuOpen])

  useEffect(() => {
    if (!isHambMenuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeHambMenu()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isHambMenuOpen, closeHambMenu])

  return (
    <button
      type="button"
      aria-label={isHambMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
      aria-expanded={isHambMenuOpen}
      aria-controls="main-navigation"
      className="cursor-pointer flex flex-col justify-center items-center gap-0.75 md:hidden"
      onClick={toggleHambMenu}
    >
      <span
        aria-hidden="true"
        className={cn(
          'w-6 h-1 block rounded-xl bg-secondary-light transform transition-transform duration-300 dark:bg-neutral-dark',
          {
            'translate-y-0.75 rotate-45': isHambMenuOpen,
          },
        )}
      ></span>
      <span
        aria-hidden="true"
        className={cn(
          'w-6 h-1 block rounded-xl bg-secondary-light transition-all duration-300 dark:bg-neutral-dark',
          {
            hidden: isHambMenuOpen,
          },
        )}
      ></span>
      <span
        aria-hidden="true"
        className={cn(
          'w-6 h-1 block rounded-xl bg-secondary-light transform transition-transform duration-300 dark:bg-neutral-dark',
          {
            '-translate-y-0.75 -rotate-45': isHambMenuOpen,
          },
        )}
      ></span>
    </button>
  )
}

export default HamburguerMenuButton
