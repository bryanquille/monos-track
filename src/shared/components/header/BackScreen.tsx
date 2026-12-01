import { useHambMenu } from "../../stores/hambMenuStore"
import { cn } from "../../utils/cn"

function BackScreen() {
  const isHambMenuOpen = useHambMenu((state) => state.isHambMenuOpen)
  const closeHambMenu = useHambMenu((state) => state.closeHambMenu)

  return (
    <button
      type="button"
      aria-label="Cerrar menú"
      tabIndex={-1}
      onClick={closeHambMenu}
      className={cn(
        'fixed inset-0 z-30 bg-secondary-light/50 backdrop-blur-sm transition-opacity duration-200 md:hidden',
        isHambMenuOpen ? 'visible opacity-100' : 'invisible opacity-0',
      )}
    />
  )
}

export default BackScreen
