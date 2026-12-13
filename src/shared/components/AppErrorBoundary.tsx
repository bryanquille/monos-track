import { Component, type ErrorInfo, type ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'
import { cn } from '../utils/cn'

interface AppErrorBoundaryProps {
  children: ReactNode
}

interface AppErrorBoundaryState {
  hasError: boolean
}

class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error no controlado en la aplicación:', error, errorInfo)
  }

  handleReload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-screen place-items-center p-6">
          <div
            role="alert"
            className={cn(
              'flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border p-8 text-center',
              'border-red-500/30 bg-white text-secondary-light',
              'dark:border-red-500/20 dark:bg-tertiary-dark dark:text-neutral-dark',
            )}
          >
            <span className="rounded-full bg-red-500/10 p-3 text-red-600 dark:text-red-400">
              <TriangleAlert size={32} aria-hidden="true" />
            </span>
            <h1 className="text-xl font-semibold">Algo salió mal</h1>
            <p className="text-sm opacity-70">
              Ocurrió un error inesperado al mostrar la aplicación. Recarga la página para
              intentarlo de nuevo.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="cursor-pointer rounded-lg bg-primary px-4 py-2.5 font-semibold text-white transition-colors hover:bg-primary/85"
            >
              Recargar la aplicación
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default AppErrorBoundary
