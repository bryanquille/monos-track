import { useEffect, useRef, type MouseEvent, type ReactNode, type SyntheticEvent } from 'react'
import { cn } from '../utils/cn'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  labelledBy: string
  describedBy?: string
  className?: string
  children: ReactNode
}

/**
 * Modal basado en <dialog> nativo.
 *
 * Aporta gratis lo que exige un diálogo accesible: role="dialog" implícito,
 * aria-modal, focus trap, cierre con Escape y restauración del foco al abrirse.
 */
function Modal({ isOpen, onClose, labelledBy, describedBy, className, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen && !dialog.open) {
      dialog.showModal()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  // Bloquea el scroll del documento mientras el diálogo está abierto.
  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen])

  // Restaura el foco aunque el padre desmonte el modal al cerrarlo.
  useEffect(() => {
    if (!isOpen) return

    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null

    return () => {
      if (trigger && document.contains(trigger)) trigger.focus()
    }
  }, [isOpen])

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
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className={cn(
        'm-auto border-0 p-0 text-secondary-light',
        'backdrop:bg-black/50 backdrop:backdrop-blur-sm',
        'dark:text-neutral-dark',
        className,
      )}
    >
      {children}
    </dialog>
  )
}

export default Modal
