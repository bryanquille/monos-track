import { useEffect, useRef, type FocusEvent } from 'react'
import { CircleCheck, CircleX, TriangleAlert, X } from 'lucide-react'
import { cn } from '../../utils/cn'
import type { ToastItem, ToastVariant } from '../../stores/toastStore'

const variantStyles: Record<
  ToastVariant,
  { icon: typeof CircleCheck; accent: string; iconColor: string }
> = {
  success: {
    icon: CircleCheck,
    accent: 'bg-emerald-600 dark:bg-emerald-400',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  warning: {
    icon: TriangleAlert,
    accent: 'bg-amber-600 dark:bg-amber-400',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  error: {
    icon: CircleX,
    accent: 'bg-red-600 dark:bg-red-400',
    iconColor: 'text-red-600 dark:text-red-400',
  },
}

interface ToastProps {
  toast: ToastItem
  onDismiss: (id: number) => void
}

function Toast({ toast, onDismiss }: ToastProps) {
  const { id, variant, title, description, duration } = toast
  const { icon: Icon, accent, iconColor } = variantStyles[variant]

  const remainingRef = useRef(duration)
  const startedAtRef = useRef(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hoveredRef = useRef(false)
  const focusedRef = useRef(false)
  const pausedRef = useRef(false)

  useEffect(() => {
    startedAtRef.current = Date.now()
    timerRef.current = setTimeout(() => onDismiss(id), remainingRef.current)

    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current)
    }
  }, [id, onDismiss])

  function pauseTimer() {
    if (timerRef.current === null) return

    clearTimeout(timerRef.current)
    timerRef.current = null
    remainingRef.current = Math.max(0, remainingRef.current - (Date.now() - startedAtRef.current))
  }

  function resumeTimer() {
    if (timerRef.current !== null) return

    startedAtRef.current = Date.now()
    timerRef.current = setTimeout(() => onDismiss(id), remainingRef.current)
  }

  function syncPausedState() {
    const shouldPause = hoveredRef.current || focusedRef.current
    if (shouldPause === pausedRef.current) return

    pausedRef.current = shouldPause
    if (shouldPause) pauseTimer()
    else resumeTimer()
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return

    focusedRef.current = false
    syncPausedState()
  }

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      aria-atomic="true"
      onMouseEnter={() => {
        hoveredRef.current = true
        syncPausedState()
      }}
      onMouseLeave={() => {
        hoveredRef.current = false
        syncPausedState()
      }}
      onFocus={() => {
        focusedRef.current = true
        syncPausedState()
      }}
      onBlur={handleBlur}
      className={cn(
        'pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-xl border py-3 pr-2 pl-4 shadow-sm',
        'border-neutral-light/60 bg-white text-secondary-light',
        'dark:border-white/10 dark:bg-tertiary-dark dark:text-neutral-dark dark:shadow-none',
        'motion-safe:animate-[toast-in_180ms_ease-out]',
      )}
    >
      <span aria-hidden="true" className={cn('absolute inset-y-0 left-0 w-1', accent)} />
      <Icon size={20} aria-hidden="true" className={cn('mt-0.5 shrink-0', iconColor)} />
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-5 font-semibold text-secondary-light dark:text-neutral-dark">
          {title}
        </p>
        {description ? (
          <p className="mt-0.5 text-sm leading-5 text-gray-text dark:text-neutral-light">
            {description}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(id)}
        aria-label={`Cerrar notificación: ${title}`}
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-lg text-gray-text transition-colors',
          'hover:bg-secondary-light/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          'dark:text-neutral-light dark:hover:bg-neutral-dark/10',
        )}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  )
}

export default Toast
