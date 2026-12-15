import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useReadMovement } from './useReadMovement'
import { useEditMovement } from './useEditMovement'
import { useDeleteMovementModal } from './useDeleteMovementModal'
import { makeMovement } from '../../../test/factories/movements'

const movement = makeMovement()

describe('useReadMovement', () => {
  it('abre los detalles con el movimiento seleccionado y los cierra limpiando el estado', () => {
    const { result } = renderHook(() => useReadMovement())

    expect(result.current.isDetailsModalOpen).toBe(false)
    expect(result.current.selectedMovement).toBeNull()

    act(() => result.current.handleViewDetails(movement))

    expect(result.current.isDetailsModalOpen).toBe(true)
    expect(result.current.selectedMovement).toBe(movement)

    act(() => result.current.handleCloseModal())

    expect(result.current.isDetailsModalOpen).toBe(false)
    expect(result.current.selectedMovement).toBeNull()
  })
})

describe('useEditMovement', () => {
  it('abre la edición con el movimiento seleccionado y la cierra limpiando el estado', () => {
    const { result } = renderHook(() => useEditMovement())

    act(() => result.current.handleOpenEdit(movement))

    expect(result.current.isEditModalOpen).toBe(true)
    expect(result.current.selectedMovementToEdit).toBe(movement)

    act(() => result.current.handleCloseEdit())

    expect(result.current.isEditModalOpen).toBe(false)
    expect(result.current.selectedMovementToEdit).toBeNull()
  })
})

describe('useDeleteMovementModal', () => {
  it('abre el borrado con el movimiento seleccionado y lo cierra limpiando el estado', () => {
    const { result } = renderHook(() => useDeleteMovementModal())

    act(() => result.current.handleOpenDelete(movement))

    expect(result.current.isDeleteModalOpen).toBe(true)
    expect(result.current.selectedMovementToDelete).toBe(movement)

    act(() => result.current.handleCloseDelete())

    expect(result.current.isDeleteModalOpen).toBe(false)
    expect(result.current.selectedMovementToDelete).toBeNull()
  })
})
