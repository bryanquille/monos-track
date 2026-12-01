import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '../../utils/cn'

type SurfaceTone = 'default' | 'muted' | 'danger'
type SurfacePadding = 'none' | 'sm' | 'md' | 'lg'

const toneClasses: Record<SurfaceTone, string> = {
  default:
    'border border-neutral-light/60 bg-white dark:border-white/10 dark:bg-tertiary-dark',
  muted:
    'border border-neutral-light/50 bg-blue-50/60 dark:border-white/10 dark:bg-white/[0.03]',
  danger:
    'border border-red-500/30 bg-white dark:border-red-400/30 dark:bg-tertiary-dark',
}

const paddingClasses: Record<SurfacePadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6 md:p-8',
}

interface SurfaceProps extends ComponentPropsWithoutRef<'div'> {
  tone?: SurfaceTone
  padding?: SurfacePadding
}

export function Surface({
  tone = 'default',
  padding = 'md',
  className,
  ...props
}: SurfaceProps) {
  return (
    <div
      className={cn('rounded-xl', toneClasses[tone], paddingClasses[padding], className)}
      {...props}
    />
  )
}
