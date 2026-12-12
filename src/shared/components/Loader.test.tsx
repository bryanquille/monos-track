import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Loader from './Loader'

describe('Loader', () => {
  it('muestra el texto cuando se proporciona', () => {
    render(<Loader text="Cargando movimientos..." />)

    expect(screen.getByText('Cargando movimientos...')).toBeInTheDocument()
  })

  it('no muestra texto cuando no se proporciona', () => {
    render(<Loader />)

    expect(screen.queryByRole('paragraph')).not.toBeInTheDocument()
  })
})
