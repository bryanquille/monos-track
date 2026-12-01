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
      <p className="text-sm text-gray-text dark:text-neutral-light/80">
        Elige cómo se ve Monos Track en este dispositivo.
      </p>
      <div
        role="group"
        aria-label="Tema de la aplicación"
        className="inline-flex w-fit gap-1 rounded-lg border border-neutral-light/70 bg-blue-50/60 p-1 dark:border-white/10 dark:bg-white/[0.03]"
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
                'inline-flex h-9 items-center gap-2 rounded-md px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
                isActive
                  ? 'bg-primary text-white'
                  : 'text-gray-text hover:bg-white hover:text-secondary-light dark:text-neutral-light/80 dark:hover:bg-white/5 dark:hover:text-neutral-dark',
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
