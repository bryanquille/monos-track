import { Link } from "@tanstack/react-router"
import type { ComponentPropsWithoutRef } from "react";

interface LoginButtonProps extends ComponentPropsWithoutRef<'a'> {
  handleClick?: () => void
  text?: string
  search?: { redirect?: string }
}

function LoginButton({ handleClick, text = 'Iniciar Sesión', search, ...props }: LoginButtonProps) {
  return (
    <Link
      to="/login"
      search={search}
      onClick={handleClick}
      {...props}
    >
      {text}
    </Link>
  )
}

export default LoginButton