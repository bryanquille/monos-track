import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { CustomCategory } from '../types/settingsTypes'
import CategoryEditModal from './CategoryEditModal'

vi.mock('./EmojiPickerField', () => ({
  default: ({
    value,
    onChange,
    error,
    panelClassName,
  }: {
    value: string
    onChange: (emoji: string) => void
    error?: string
    panelClassName?: string
  }) => (
    <div data-testid="emoji-field" data-panel-class={panelClassName}>
      <button type="button" onClick={() => onChange('🐾')}>
        Elegir emoji de prueba
      </button>
      <span data-testid="emoji-value">{value}</span>
      {error && <p role="alert">{error}</p>}
    </div>
  ),
}))

const category = (overrides: Partial<CustomCategory> = {}): CustomCategory => ({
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
  ...overrides,
})

type CategoryEditModalOverrides = Partial<Parameters<typeof CategoryEditModal>[0]>

const renderModal = (overrides: CategoryEditModalOverrides = {}) => {
  const onClose = overrides.onClose ?? vi.fn()
  const onSave = overrides.onSave ?? vi.fn().mockResolvedValue(undefined)
  render(
    <CategoryEditModal
      category={category()}
      categories={[]}
      isPending={false}
      {...overrides}
      onClose={onClose}
      onSave={onSave}
    />,
  )
  return { onClose, onSave }
}

describe('CategoryEditModal', () => {
  it('parte de los valores actuales y guarda los cambios', async () => {
    const { onSave } = renderModal({})

    expect(screen.getByLabelText('Nombre')).toHaveValue('Perros')
    expect(screen.getByTestId('emoji-value')).toHaveTextContent('🦴')
    expect(screen.getByTestId('emoji-field')).toHaveAttribute(
      'data-panel-class',
      'sm:left-0 sm:right-auto',
    )

    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Perros y gatos' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith({
        id: 'category-1',
        label: 'Perros y gatos',
        emoji: '🦴',
      }),
    )
  })

  it('permite cambiar el emoji', async () => {
    const { onSave } = renderModal({})

    fireEvent.click(screen.getByRole('button', { name: 'Elegir emoji de prueba' }))
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'category-1', emoji: '🐾' }),
      ),
    )
  })

  it('cierra con el botón Cancelar y con la X', () => {
    const { onClose } = renderModal({})

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('impide reutilizar el nombre de otra categoría', async () => {
    const { onSave } = renderModal({ categories: [category({ id: 'category-2' })] })

    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Perros' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Ya existe otra categoría con ese nombre')).toBeInTheDocument()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('impide reutilizar nombres integrados', async () => {
    const { onSave } = renderModal({})

    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Alimentación' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(
      await screen.findByText('Ya existe una categoría integrada con ese nombre'),
    ).toBeInTheDocument()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('impide reutilizar emojis de otras categorías', async () => {
    const { onSave } = renderModal({
      categories: [category({ id: 'category-2', value: 'gatos', label: 'Gatos', emoji: '🐾' })],
    })

    fireEvent.click(screen.getByRole('button', { name: 'Elegir emoji de prueba' }))
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(
      await screen.findByText('Ese emoji ya está en uso por otra categoría'),
    ).toBeInTheDocument()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('muestra el error de la API sin cerrar el modal', async () => {
    const onSave = vi.fn().mockRejectedValue(new Error('No se pudo actualizar la categoría.'))
    renderModal({ onSave })

    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('No se pudo actualizar la categoría.')).toBeInTheDocument()
  })

  it('en ingresos no pide emoji', async () => {
    const { onSave } = renderModal({
      category: category({ kind: 'income', value: 'bonos', label: 'Bonos', emoji: null }),
    })

    expect(screen.queryByRole('button', { name: 'Elegir emoji de prueba' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith({ id: 'category-1', label: 'Bonos', emoji: null }),
    )
  })
})
