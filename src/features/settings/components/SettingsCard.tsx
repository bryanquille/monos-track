import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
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
    <section
      className={cn(
        'w-[95%] max-w-7xl mx-auto p-4 rounded-xl border',
        'flex flex-col gap-6',
        isDanger
          ? 'border-red-500/40 bg-red-50/60 dark:border-red-500/30 dark:bg-red-950/20 dark:text-neutral-dark'
          : 'border-neutral-light/50 bg-neutral-light/50 dark:border-neutral-light/10 dark:bg-tertiary-dark dark:text-neutral-dark',
      )}
    >
      <header className="flex items-start gap-3">
        <span
          className={cn(
            'shrink-0 p-2 rounded-lg',
            isDanger
              ? 'bg-red-500/10 text-red-600 dark:text-red-400'
              : 'bg-primary/10 text-primary',
          )}
        >
          <Icon size={22} aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-medium">{title}</h2>
          {description && (
            <p className="text-sm opacity-70 text-pretty">{description}</p>
          )}
        </div>
      </header>
      {children}
    </section>
  )
}

export default SettingsCard
