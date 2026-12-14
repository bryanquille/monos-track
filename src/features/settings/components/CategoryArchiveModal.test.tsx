import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { CustomCategory } from '../types/settingsTypes'
import CategoryArchiveModal from './CategoryArchiveModal'

const category: CustomCategory = {
  id: 'category-1',
  user_id: 'user-1',
  kind: 'expense',
  value: 'perros',
  label: 'Perros',
  color: '#8B5CF6',
  border: '#6D28D9',
  emoji: '🦴',
  created_at: '2026-12-10T10:00:00.000Z',
  archived_at: null,
}

const renderModal = ({
  isPending = false,
  onConfirm = vi.fn().mockResolvedValue(undefined),
  onClose = vi.fn(),
}: {
  isPending?: boolean
  onConfirm?: () => Promise<void>
  onClose?: () => void
} = {}) => {
  render(
    <CategoryArchiveModal
      category={category}
      isPending={isPending}
      onConfirm={onConfirm}
      onClose={onClose}
    />,
  )
  return { onConfirm, onClose }
}

describe('CategoryArchiveModal', () => {
  it('describe la categoría y sus consecuencias', () => {
    renderModal()

    expect(screen.getByRole('heading', { name: 'Archivar categoría' })).toBeInTheDocument()
    expect(screen.getByText('Perros')).toBeInTheDocument()
    expect(
      screen.getByText(/dejará de aparecer en los formularios de movimientos nuevos/),
    ).toBeInTheDocument()
    expect(screen.getByText(/El nombre y el emoji quedan reservados/)).toBeInTheDocument()
  })

  it('confirma el archivado y se cierra', async () => {
    const { onConfirm, onClose } = renderModal()

    fireEvent.click(screen.getByRole('button', { name: 'Archivar' }))

    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
  })

  it('no se cierra si falla el archivado', async () => {
    const onConfirm = vi.fn().mockRejectedValue(new Error('Fallo'))
    const { onClose } = renderModal({ onConfirm })

    fireEvent.click(screen.getByRole('button', { name: 'Archivar' }))

    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('se puede cancelar con el botón o con la X', () => {
    const { onClose } = renderModal()

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('deshabilita las acciones mientras archiva', () => {
    renderModal({ isPending: true })

    expect(screen.getByRole('button', { name: 'Archivar' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cerrar' })).toBeDisabled()
  })
})
