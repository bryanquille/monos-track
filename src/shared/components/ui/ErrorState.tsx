import { AlertCircle, RotateCcw } from 'lucide-react'
import { cn } from '../../utils/cn'
import { Button } from './Button'

interface ErrorStateProps {
  title?: string
  message?: string
  onRetry?: () => void
  className?: string
}

export function ErrorState({
  title = 'No se pudieron cargar los datos',
  message = 'Inténtalo de nuevo en unos segundos.',
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/5 p-5 dark:border-red-400/30 dark:bg-red-400/10',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          size={20}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-red-600 dark:text-red-400"
        />
        <div className="flex flex-col gap-1">
          <h3 className="font-medium text-secondary-light dark:text-neutral-dark">{title}</h3>
          <p className="text-sm text-gray-text dark:text-neutral-light/80">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          leftIcon={<RotateCcw size={16} aria-hidden="true" />}
        >
          Reintentar
        </Button>
      )}
    </div>
  )
}
