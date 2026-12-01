import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '../../utils/cn'

export function Skeleton({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-lg bg-neutral-light/40 dark:bg-white/5',
        className,
      )}
      {...props}
    />
  )
}
