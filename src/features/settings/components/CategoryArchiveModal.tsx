import { Archive, LoaderCircle, X } from 'lucide-react'
import { useEffect, useRef, type MouseEvent, type SyntheticEvent } from 'react'
import { cn } from '../../../shared/utils/cn'
import type { CustomCategory } from '../types/settingsTypes'
import { settingsSecondaryButtonClassName } from '../utils/settingsStyles'

interface CategoryArchiveModalProps {
  category: CustomCategory
  isPending: boolean
  onClose: () => void
  onConfirm: () => Promise<void>
}

function CategoryArchiveModal({
  category,
  isPending,
  onClose,
  onConfirm,
}: CategoryArchiveModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    dialog.showModal()

    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault()
    dialogRef.current?.close()
  }

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) dialogRef.current?.close()
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      aria-labelledby="archive-category-title"
      aria-describedby="archive-category-description"
      className={cn(
        'm-auto w-[95%] max-w-md rounded-xl border p-0',
        'border-amber-500/40 bg-white text-secondary-light',
        'backdrop:bg-black/60',
        'dark:border-amber-500/30 dark:bg-tertiary-dark dark:text-neutral-dark',
      )}
    >
      <div className="flex flex-col gap-4 p-5">
        <header className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-amber-500/10 p-2 text-amber-600 dark:text-amber-400">
              <Archive size={22} aria-hidden="true" />
            </span>
            <h2 id="archive-category-title" className="text-xl font-semibold">
              Archivar categoría
            </h2>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Cerrar"
            disabled={isPending}
            className="rounded-md p-1 opacity-60 hover:opacity-100"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div id="archive-category-description" className="flex flex-col gap-3 text-sm">
          <p>
            “{category.emoji ? `${category.emoji} ` : ''}
            <span className="font-semibold">{category.label}</span>” dejará de aparecer en los
            formularios de movimientos nuevos.
          </p>
          <p className="opacity-80">
            Los movimientos anteriores conservan su nombre y emoji. El nombre y el emoji quedan
            reservados y no se podrán reutilizar en otra categoría.
          </p>
        </div>

        <footer className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            disabled={isPending}
            className={settingsSecondaryButtonClassName}
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={async () => {
              try {
                await onConfirm()
                dialogRef.current?.close()
              } catch {
                // El error se muestra con sileo desde la mutación.
              }
            }}
            className={cn(
              'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-semibold text-white transition-colors',
              'bg-amber-600 hover:bg-amber-700',
              'disabled:cursor-not-allowed disabled:bg-amber-600/50',
            )}
          >
            {isPending ? (
              <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
            ) : (
              <Archive size={18} aria-hidden="true" />
            )}
            Archivar
          </button>
        </footer>
      </div>
    </dialog>
  )
}

export default CategoryArchiveModal
