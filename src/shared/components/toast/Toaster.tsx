import { createPortal } from 'react-dom'
import { dismissToast, useToasts } from '../../stores/toastStore'
import Toast from './Toast'

function Toaster() {
  const toasts = useToasts()

  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 top-[max(1rem,env(safe-area-inset-top))] z-[60] flex flex-col items-center gap-2 px-4">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </div>,
    document.body,
  )
}

export default Toaster
