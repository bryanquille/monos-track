import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AppErrorBoundary from './AppErrorBoundary'

function Crash(): never {
  throw new Error('Fallo de prueba')
}

describe('AppErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('muestra el contenido cuando no hay errores', () => {
    render(
      <AppErrorBoundary>
        <p>Contenido seguro</p>
      </AppErrorBoundary>,
    )

    expect(screen.getByText('Contenido seguro')).toBeInTheDocument()
  })

  it('muestra una pantalla de recuperación si un hijo falla', () => {
    render(
      <AppErrorBoundary>
        <Crash />
      </AppErrorBoundary>,
    )

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText('Algo salió mal')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Recargar la aplicación' })).toBeInTheDocument()
  })
})
