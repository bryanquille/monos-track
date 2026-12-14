import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MovementList } from './MovementsList'
import type { FinancialDataListTypes } from '../pages/MovementsRegisterPage'

const movement: FinancialDataListTypes = {
  amount: 42.5,
  category: 'food',
  created_at: '2026-12-12T10:00:00.000Z',
  description: 'Almuerzo',
  id: 'movement-1',
  movement_date: '2026-12-12',
  movement_type: 'expense',
  payment_method: 'cash',
  receipt_path: null,
  user_id: 'user-1',
}

const renderList = (overrides: Partial<Parameters<typeof MovementList>[0]> = {}) => {
  const onViewDetails = vi.fn()
  const onEdit = vi.fn()
  const onDelete = vi.fn()

  render(
    <MovementList
      movements={[movement]}
      categories={[]}
      onViewDetails={onViewDetails}
      onEdit={onEdit}
      onDelete={onDelete}
      {...overrides}
    />,
  )

  return { onViewDetails, onEdit, onDelete }
}

describe('MovementList', () => {
  it('etiqueta los botones de acción con contexto para lectores de pantalla', () => {
    const { onEdit } = renderList()

    const editButtons = screen.getAllByRole('button', {
      name: 'Editar Alimentación del 12-Dic-2026',
    })
    expect(editButtons).toHaveLength(2)

    fireEvent.click(editButtons[0])
    expect(onEdit).toHaveBeenCalledWith(movement)
  })

  it('muestra el estado de carga', () => {
    renderList({ movements: undefined, isPending: true })

    expect(screen.getByText('Cargando movimientos...')).toBeInTheDocument()
  })

  it('muestra el estado de error', () => {
    renderList({ movements: undefined, isError: true, error: new Error('Fallo de red') })

    expect(screen.getByRole('alert')).toHaveTextContent('No se pudieron cargar los movimientos.')
    expect(screen.getByText('Fallo de red')).toBeInTheDocument()
  })

  it('muestra el estado vacío', () => {
    renderList({ movements: [] })

    expect(screen.getByText('No hay movimientos registrados todavía.')).toBeInTheDocument()
  })
})
