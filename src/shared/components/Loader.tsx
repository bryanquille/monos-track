import { LoaderCircle } from 'lucide-react'
import { cn } from '../utils/cn'

interface LoaderProps {
  className?: string
  text?: string
}

function Loader({ className, text }: LoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={text ?? 'Cargando'}
      className={cn('flex flex-col items-center justify-center gap-3', className)}
    >
      <LoaderCircle
        size={28}
        aria-hidden="true"
        className="animate-spin text-primary"
      />
      {text && (
        <p className="text-sm text-gray-text dark:text-neutral-light/80">{text}</p>
      )}
    </div>
  )
}

export default Loader
