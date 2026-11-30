import { cn } from '../../../shared/utils/cn'

export const settingsLabelClassName = cn(
  'text-sm font-medium text-secondary-light/70 dark:text-neutral-dark/70',
)

export const settingsInputClassName = cn(
  'w-full px-4 py-3 rounded-lg border-2 transition-colors',
  'border-secondary-light/40 bg-white/70 text-secondary-light',
  'focus:border-primary focus:outline-none',
  'dark:border-neutral-light/30 dark:bg-primary-dark/40 dark:text-neutral-dark',
  'disabled:cursor-not-allowed disabled:opacity-60',
  'read-only:cursor-not-allowed read-only:opacity-70',
)

export const settingsErrorClassName = 'text-sm text-red-500 mt-1'

export const settingsHelperClassName = cn(
  'text-xs text-secondary-light/60 dark:text-neutral-dark/60',
)

export const settingsPrimaryButtonClassName = cn(
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-semibold',
  'bg-primary text-white transition-colors hover:bg-primary/80',
  'disabled:cursor-not-allowed disabled:bg-primary/50',
)

export const settingsSecondaryButtonClassName = cn(
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-semibold',
  'border-2 border-secondary-light/30 text-secondary-light transition-colors',
  'hover:border-primary hover:text-primary',
  'dark:border-neutral-light/30 dark:text-neutral-dark dark:hover:border-primary dark:hover:text-primary',
  'disabled:cursor-not-allowed disabled:opacity-50',
)
