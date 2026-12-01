import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Surface } from '../../../shared/components/ui'
import { cn } from '../../../shared/utils/cn'

interface SettingsCardProps {
  title: string
  description?: string
  icon: LucideIcon
  tone?: 'default' | 'danger'
  children: ReactNode
}

function SettingsCard({
  title,
  description,
  icon: Icon,
  tone = 'default',
  children,
}: SettingsCardProps) {
  const isDanger = tone === 'danger'

  return (
    <Surface
      tone={isDanger ? 'danger' : 'default'}
      padding="lg"
      className="flex w-full flex-col gap-6"
    >
      <header className="flex items-start gap-3">
        <Icon
          size={22}
          aria-hidden="true"
          className={cn(
            'mt-0.5 shrink-0',
            isDanger ? 'text-red-600 dark:text-red-400' : 'text-primary',
          )}
        />
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold">{title}</h2>
          {description && (
            <p className="text-sm text-pretty text-gray-text dark:text-neutral-light/80">
              {description}
            </p>
          )}
        </div>
      </header>
      {children}
    </Surface>
  )
}

export default SettingsCard
