import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MovementList } from './MovementsList'
import type { FinancialDataListTypes } from '../types/movementsTypes'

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
  const onLoadMore = vi.fn()

  render(
    <MovementList
      movements={[movement]}
      categories={[]}
      onViewDetails={onViewDetails}
      onEdit={onEdit}
      onDelete={onDelete}
      onLoadMore={onLoadMore}
      {...overrides}
    />,
  )

  return { onViewDetails, onEdit, onDelete, onLoadMore }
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

  it('usa áreas táctiles suficientes en los botones de acción', () => {
    renderList()

    const editButtons = screen.getAllByRole('button', {
      name: 'Editar Alimentación del 12-Dic-2026',
    })

    expect(editButtons[0]).toHaveClass('h-10', 'w-10')
    expect(editButtons[1]).toHaveClass('h-9', 'w-9')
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

  it('muestra el conteo y carga la siguiente página desde el servidor', () => {
    const { onLoadMore } = renderList({ totalCount: 25, hasNextPage: true })

    expect(screen.getByText('Mostrando 1 de 25')).toBeInTheDocument()
    const button = screen.getByRole('button', { name: 'Cargar más movimientos (1 de 25)' })
    expect(button).toBeEnabled()

    fireEvent.click(button)

    expect(onLoadMore).toHaveBeenCalledTimes(1)
  })

  it('usa la etiqueta simple si no recibe el total', () => {
    renderList({ hasNextPage: true })

    expect(screen.getByRole('button', { name: 'Cargar más movimientos' })).toBeEnabled()
  })

  it('deshabilita el botón mientras carga la siguiente página', () => {
    renderList({ totalCount: 25, hasNextPage: true, isFetchingNextPage: true })

    expect(screen.getByRole('button', { name: 'Cargando más movimientos...' })).toBeDisabled()
  })

  it('muestra el error al cargar más sin ocultar la lista', () => {
    renderList({ hasNextPage: true, loadMoreError: new Error('Timeout') })

    expect(screen.getByRole('alert')).toHaveTextContent(
      'No se pudieron cargar más movimientos. Timeout',
    )
    expect(screen.getAllByText('Almuerzo').length).toBeGreaterThan(0)
  })
})
