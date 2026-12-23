import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { CustomCategory } from '../types/settingsTypes'
import CategoryForm from './CategoryForm'

const mocks = vi.hoisted(() => ({
  success: vi.fn(),
  error: vi.fn(),
}))

vi.mock('../../../shared/stores/toastStore', () => ({
  toast: {
    success: mocks.success,
    error: mocks.error,
  },
}))

vi.mock('./EmojiPickerField', () => ({
  default: ({
    value,
    onChange,
    error,
  }: {
    value: string
    onChange: (emoji: string) => void
    error?: string
  }) => (
    <div>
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
  emoji: '🐾',
  created_at: '2026-12-10T10:00:00.000Z',
  archived_at: null,
  ...overrides,
})

type CategoryFormOverrides = Partial<Parameters<typeof CategoryForm>[0]> & {
  onCreate: Parameters<typeof CategoryForm>[0]['onCreate']
}

const renderForm = (overrides: CategoryFormOverrides) =>
  render(<CategoryForm kind="expense" categories={[]} isPending={false} {...overrides} />)

describe('CategoryForm', () => {
  beforeEach(() => {
    mocks.success.mockReset()
    mocks.error.mockReset()
  })

  it('valida que las categorías de gasto lleven emoji', async () => {
    const onCreate = vi.fn().mockResolvedValue(undefined)
    renderForm({ onCreate })

    fireEvent.change(screen.getByLabelText('Nombre de la nueva categoría de gasto'), {
      target: { value: 'Mascotas' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Añadir' }))

    expect(await screen.findByText('Elige un emoji para la categoría')).toBeInTheDocument()
    expect(onCreate).not.toHaveBeenCalled()
  })

  it('crea una categoría de gasto con su slug, color y emoji', async () => {
    const onCreate = vi.fn().mockResolvedValue(undefined)
    renderForm({ onCreate })

    fireEvent.change(screen.getByLabelText('Nombre de la nueva categoría de gasto'), {
      target: { value: 'Mascotas y Vet' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Elegir emoji de prueba' }))
    fireEvent.click(screen.getByRole('button', { name: 'Añadir' }))

    await waitFor(() =>
      expect(onCreate).toHaveBeenCalledWith({
        kind: 'expense',
        value: 'mascotas_y_vet',
        label: 'Mascotas y Vet',
        color: expect.any(String),
        border: expect.any(String),
        emoji: '🐾',
      }),
    )
    expect(mocks.success).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Categoría creada' }),
    )
    expect(screen.getByLabelText('Nombre de la nueva categoría de gasto')).toHaveValue('')
  })

  it('crea una categoría de ingreso sin emoji', async () => {
    const onCreate = vi.fn().mockResolvedValue(undefined)
    renderForm({ kind: 'income', onCreate })

    fireEvent.change(screen.getByLabelText('Nombre de la nueva categoría de ingreso'), {
      target: { value: 'Alquileres' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Añadir' }))

    await waitFor(() =>
      expect(onCreate).toHaveBeenCalledWith({
        kind: 'income',
        value: 'alquileres',
        label: 'Alquileres',
        color: undefined,
        border: undefined,
        emoji: null,
      }),
    )
  })

  it('rechaza nombres de categorías integradas', async () => {
    const onCreate = vi.fn().mockResolvedValue(undefined)
    renderForm({ onCreate })

    fireEvent.change(screen.getByLabelText('Nombre de la nueva categoría de gasto'), {
      target: { value: 'Alimentación' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Elegir emoji de prueba' }))
    fireEvent.click(screen.getByRole('button', { name: 'Añadir' }))

    expect(
      await screen.findByText('Ya existe una categoría integrada con ese nombre'),
    ).toBeInTheDocument()
    expect(onCreate).not.toHaveBeenCalled()
  })

  it('no reutiliza nombres de categorías custom', async () => {
    const onCreate = vi.fn().mockResolvedValue(undefined)
    renderForm({ categories: [category()], onCreate })

    fireEvent.change(screen.getByLabelText('Nombre de la nueva categoría de gasto'), {
      target: { value: 'Perros' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Elegir emoji de prueba' }))
    fireEvent.click(screen.getByRole('button', { name: 'Añadir' }))

    expect(await screen.findByText('Ya existe una categoría con ese nombre')).toBeInTheDocument()
    expect(onCreate).not.toHaveBeenCalled()
  })

  it('avisa de nombres reservados por categorías archivadas', async () => {
    const onCreate = vi.fn().mockResolvedValue(undefined)
    renderForm({
      categories: [category({ archived_at: '2026-12-11T10:00:00.000Z' })],
      onCreate,
    })

    fireEvent.change(screen.getByLabelText('Nombre de la nueva categoría de gasto'), {
      target: { value: 'Perros' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Elegir emoji de prueba' }))
    fireEvent.click(screen.getByRole('button', { name: 'Añadir' }))

    expect(
      await screen.findByText(
        'Ese nombre pertenece a una categoría archivada. Los nombres archivados no se reutilizan.',
      ),
    ).toBeInTheDocument()
    expect(onCreate).not.toHaveBeenCalled()
  })

  it('no permite repetir un emoji en uso', async () => {
    const onCreate = vi.fn().mockResolvedValue(undefined)
    renderForm({ categories: [category({ label: 'Perros' })], onCreate })

    fireEvent.change(screen.getByLabelText('Nombre de la nueva categoría de gasto'), {
      target: { value: 'Gatos' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Elegir emoji de prueba' }))
    fireEvent.click(screen.getByRole('button', { name: 'Añadir' }))

    expect(
      await screen.findByText('Ese emoji ya está en uso por otra categoría'),
    ).toBeInTheDocument()
    expect(onCreate).not.toHaveBeenCalled()
  })

  it('muestra el error de la API sin tocar el formulario', async () => {
    const onCreate = vi.fn().mockRejectedValue(new Error('No se pudo crear la categoría.'))
    renderForm({ onCreate })

    fireEvent.change(screen.getByLabelText('Nombre de la nueva categoría de gasto'), {
      target: { value: 'Perros' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Elegir emoji de prueba' }))
    fireEvent.click(screen.getByRole('button', { name: 'Añadir' }))

    expect(await screen.findByText('No se pudo crear la categoría.')).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre de la nueva categoría de gasto')).toHaveValue('Perros')
  })
})
