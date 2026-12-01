import { Link } from "@tanstack/react-router"
import { useHambMenu } from "../../stores/hambMenuStore"
import Logo from "../Logo"

function BrandLogo() {
  const closeHambMenu = useHambMenu((state) => state.closeHambMenu)

  return (
    <Link
      to="/"
      aria-label="Ir al inicio de Monos Track"
      className="flex shrink-0 items-center gap-2 rounded-lg focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none"
      onClick={closeHambMenu}
    >
      <Logo className="size-9" />
      <strong className="font-Plus-Jakarta-Sans text-lg font-bold text-secondary-light lg:text-xl dark:text-neutral-dark">
        Monos Track
      </strong>
    </Link>
  )
}

export default BrandLogo
