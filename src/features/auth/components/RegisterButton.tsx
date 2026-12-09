import { Link } from "@tanstack/react-router"
import type { ComponentPropsWithoutRef } from "react"

interface RegisterButtonProps extends ComponentPropsWithoutRef<'a'> {
  handleClick?: () => void
  text?: string
  search?: { redirect?: string }
}

function RegisterButton({
  handleClick,
  text = "Registrarse",
  search,
  ...props
}: RegisterButtonProps) {
  return (
    <Link
      to="/register"
      search={search}
      onClick={handleClick}
      {...props}
    >
      {text}
    </Link>
  )
}

export default RegisterButton