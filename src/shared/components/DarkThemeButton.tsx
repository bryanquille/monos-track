import { Moon, Sun } from "lucide-react"
import { IconButton } from "./ui/Button"
import { useTheme } from "../stores/themeStore"

interface DarkThemeButtonProps {
  className?: string
}

function DarkThemeButton({ className }: DarkThemeButtonProps) {
  const isDark = useTheme((state) => state.isDark)
  const toggleTheme = useTheme((state) => state.toggleTheme)

  return (
    <IconButton
      label={isDark ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
      aria-pressed={isDark}
      onClick={toggleTheme}
      className={className}
      icon={
        isDark ? (
          <Sun size={18} aria-hidden="true" />
        ) : (
          <Moon size={18} aria-hidden="true" />
        )
      }
    />
  )
}

export default DarkThemeButton
