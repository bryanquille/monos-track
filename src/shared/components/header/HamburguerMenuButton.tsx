import { useEffect } from "react"
import { useHambMenu } from "../../stores/hambMenuStore"
import { cn } from "../../utils/cn"

function HamburguerMenuButton() {
  const isHambMenuOpen = useHambMenu((state) => state.isHambMenuOpen)
  const toggleHambMenu = useHambMenu((state) => state.toggleHambMenu)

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

  return (
    <button
      type="button"
      aria-label={isHambMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
      aria-expanded={isHambMenuOpen}
      aria-controls="main-navigation"
      className="flex size-9 flex-col items-center justify-center gap-1.5 rounded-lg text-secondary-light transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none md:hidden dark:text-neutral-dark dark:hover:bg-white/5"
      onClick={toggleHambMenu}
    >
      <span
        className={cn(
          'block h-0.5 w-5 rounded-full bg-current transition-transform duration-200',
          isHambMenuOpen && 'translate-y-2 rotate-45',
        )}
      />
      <span
        className={cn(
          'block h-0.5 w-5 rounded-full bg-current transition-opacity duration-200',
          isHambMenuOpen && 'opacity-0',
        )}
      />
      <span
        className={cn(
          'block h-0.5 w-5 rounded-full bg-current transition-transform duration-200',
          isHambMenuOpen && '-translate-y-2 -rotate-45',
        )}
      />
    </button>
  )
}

export default HamburguerMenuButton
