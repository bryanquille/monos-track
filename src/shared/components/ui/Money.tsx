import { cn } from '../../utils/cn'
import { formatCurrency } from '../../utils/format'

type MoneyTone = 'default' | 'income' | 'expense' | 'muted'

const toneClasses: Record<MoneyTone, string> = {
  default: 'text-secondary-light dark:text-neutral-dark',
  income: 'text-emerald-600 dark:text-emerald-400',
  expense: 'text-red-600 dark:text-red-400',
  muted: 'text-gray-text dark:text-neutral-light/80',
}

interface MoneyProps {
  value: number | null | undefined
  tone?: MoneyTone
  className?: string
}

export function Money({ value, tone = 'default', className }: MoneyProps) {
  return (
    <span className={cn('font-Geist-Mono tabular-nums', toneClasses[tone], className)}>
      {formatCurrency(value)}
    </span>
  )
}
