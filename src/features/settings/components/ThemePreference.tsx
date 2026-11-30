import { Moon, Sun } from 'lucide-react'
import { cn } from '../../../shared/utils/cn'
import { useTheme } from '../../../shared/stores/themeStore'

const options = [
  { value: false, label: 'Claro', icon: Sun },
  { value: true, label: 'Oscuro', icon: Moon },
]

function ThemePreference() {
  const isDark = useTheme((state) => state.isDark)
  const setTheme = useTheme((state) => state.setTheme)

  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-medium">Tema</h3>
      <p className="text-sm opacity-70">
        Elige cómo se ve Monos Track en este dispositivo.
      </p>
      <div
        role="group"
        aria-label="Tema de la aplicación"
        className="inline-flex w-fit gap-1 rounded-lg border border-secondary-light/20 bg-white/50 p-1 dark:border-neutral-light/20 dark:bg-primary-dark/40"
      >
        {options.map(({ value, label, icon: Icon }) => {
          const isActive = isDark === value

          return (
            <button
              key={label}
              type="button"
              aria-pressed={isActive}
              onClick={() => setTheme(value)}
              className={cn(
                'inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-white'
                  : 'text-secondary-light/70 hover:bg-primary/10 dark:text-neutral-dark/70',
              )}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default ThemePreference
