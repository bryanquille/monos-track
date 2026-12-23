import { LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { toast } from '../../../shared/stores/toastStore'
import { cn } from '../../../shared/utils/cn'
import { useAuthStore } from '../../auth/store/authStore'
import { useUpdatePreferences } from '../hooks/useUpdatePreferences'
import { getErrorMessage } from '../utils/settingsErrors'

function AutoBalancePreference() {
  const user = useAuthStore((state) => state.user)
  const updatePreferences = useUpdatePreferences()

  const storedValue = Boolean(user?.user_metadata.preferences?.auto_balance_carry_over)
  const [optimisticValue, setOptimisticValue] = useState<boolean | null>(null)
  const enabled = optimisticValue ?? storedValue

  const handleToggle = async () => {
    const nextValue = !enabled
    setOptimisticValue(nextValue)

    try {
      await updatePreferences.mutateAsync({
        auto_balance_carry_over: nextValue,
      })
      toast.success({
        title: 'Preferencia guardada',
        description: 'La automatización se activará próximamente.',
      })
    } catch (error) {
      toast.error({
        title: 'No se pudo guardar la preferencia',
        description: getErrorMessage(error, 'Inténtalo de nuevo.'),
      })
    } finally {
      setOptimisticValue(null)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-medium">Arrastre automático de balance</h3>
        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
          Próximamente
        </span>
      </div>
      <div className="flex items-start justify-between gap-4">
        <p id="auto-balance-help" className="max-w-2xl text-sm opacity-70">
          Agrega automáticamente el balance del mes anterior al mes actual. Por ahora solo guardamos
          tu preferencia; todavía no se crean movimientos.
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-describedby="auto-balance-help"
          aria-label="Agregar el balance del mes anterior al mes actual"
          disabled={updatePreferences.isPending}
          onClick={handleToggle}
          className={cn(
            'relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full',
            'transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
            enabled ? 'bg-primary' : 'bg-neutral-light dark:bg-neutral-light/30',
            updatePreferences.isPending && 'cursor-not-allowed opacity-60',
          )}
        >
          <span
            className={cn(
              'inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform',
              enabled ? 'translate-x-6' : 'translate-x-1',
            )}
          />
          {updatePreferences.isPending && (
            <LoaderCircle
              size={14}
              className="absolute right-1.5 animate-spin text-white"
              aria-hidden="true"
            />
          )}
        </button>
      </div>
    </div>
  )
}

export default AutoBalancePreference
