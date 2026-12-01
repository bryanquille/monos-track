import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-neutral-light/70 px-6 py-10 text-center dark:border-white/15',
        className,
      )}
    >
      {icon && (
        <span className="grid size-10 place-items-center rounded-lg bg-neutral-light/30 text-gray-text dark:bg-white/5 dark:text-neutral-light/80">
          {icon}
        </span>
      )}
      <div className="flex flex-col gap-1">
        <h3 className="font-medium text-secondary-light dark:text-neutral-dark">{title}</h3>
        {description && (
          <p className="max-w-md text-sm text-gray-text dark:text-neutral-light/80">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  )
}
