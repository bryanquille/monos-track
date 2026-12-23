import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { User } from '@supabase/supabase-js'
import { useAuthStore } from '../../auth/store/authStore'
import type { CustomCategory } from '../types/settingsTypes'
import CustomCategoriesSection from './CustomCategoriesSection'

const mocks = vi.hoisted(() => ({
  useCustomCategories: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  archive: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  state: { isLoading: false, isError: false },
}))

vi.mock('../hooks/useCustomCategories', () => ({
  useCustomCategories: mocks.useCustomCategories,
}))
vi.mock('../hooks/useCreateCustomCategory', () => ({
  useCreateCustomCategory: () => ({ mutateAsync: mocks.create, isPending: false }),
}))
vi.mock('../hooks/useUpdateCustomCategory', () => ({
  useUpdateCustomCategory: () => ({ mutateAsync: mocks.update, isPending: false }),
}))
vi.mock('../hooks/useArchiveCustomCategory', () => ({
  useArchiveCustomCategory: () => ({ mutateAsync: mocks.archive, isPending: false }),
}))
vi.mock('../../../shared/stores/toastStore', () => ({
  toast: {
    success: mocks.success,
    error: mocks.error,
  },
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

const user = {
  id: 'user-1',
  email: 'ana@example.com',
  user_metadata: {},
} as unknown as User

const setCategories = (data: CustomCategory[]) => {
  mocks.useCustomCategories.mockReturnValue({
    data,
    isLoading: mocks.state.isLoading,
    isError: mocks.state.isError,
  })
}

const renderSection = () => render(<CustomCategoriesSection />)

describe('CustomCategoriesSection', () => {
  beforeEach(() => {
    mocks.create.mockReset().mockResolvedValue(undefined)
    mocks.update.mockReset().mockResolvedValue(undefined)
    mocks.archive.mockReset().mockResolvedValue(undefined)
    mocks.success.mockReset()
    mocks.error.mockReset()
    mocks.state.isLoading = false
    mocks.state.isError = false
    setCategories([])
    useAuthStore.setState({ user, isLoading: false })
  })

  it('muestra el estado de carga', () => {
    mocks.state.isLoading = true
    setCategories([])
    renderSection()

    expect(screen.getByText('Cargando categorías...')).toBeInTheDocument()
  })

  it('muestra un error si no cargan las categorías', () => {
    mocks.state.isError = true
    setCategories([])
    renderSection()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'No se pudieron cargar tus categorías. Inténtalo de nuevo más tarde.',
    )
  })

  it('muestra el estado vacío de gastos', () => {
    renderSection()

    expect(
      screen.getByText('Todavía no tienes categorías personalizadas de gastos.'),
    ).toBeInTheDocument()
  })

  it('lista activas y archivadas de la pestaña actual', () => {
    setCategories([
      category(),
      category({
        id: 'category-2',
        value: 'veterinario',
        label: 'Veterinario',
        archived_at: '2026-12-11T10:00:00.000Z',
      }),
      category({ id: 'category-3', kind: 'income', value: 'bonos', label: 'Bonos', emoji: null }),
    ])
    renderSection()

    expect(screen.getByText('Perros')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Editar Perros' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Archivar Perros' })).toBeInTheDocument()
    expect(screen.getByText('Archivadas (1)')).toBeInTheDocument()
    expect(screen.getByText('Veterinario')).toBeInTheDocument()
    expect(screen.queryByText('Bonos')).not.toBeInTheDocument()
  })

  it('presenta las categorías activas en una fila compacta horizontal', () => {
    setCategories([category()])
    renderSection()

    const row = screen.getByText('Perros').closest('li')
    expect(row).toHaveClass('flex', 'items-center', 'gap-2', 'px-3', 'py-2')
    expect(row).not.toHaveClass('flex-col')

    const editButton = screen.getByRole('button', { name: 'Editar Perros' })
    const archiveButton = screen.getByRole('button', { name: 'Archivar Perros' })
    const actions = editButton.parentElement

    expect(editButton).toHaveClass('inline-flex', 'h-9', 'w-9')
    expect(archiveButton).toHaveClass('inline-flex', 'h-9', 'w-9')
    expect(actions).toHaveClass('flex', 'shrink-0', 'items-center', 'gap-1')
    expect(actions).not.toHaveClass('self-end')
  })

  it('cambia a ingresos con clic y con las flechas del teclado', async () => {
    renderSection()

    fireEvent.click(screen.getByRole('tab', { name: 'Ingresos' }))
    expect(screen.getByRole('tab', { name: 'Ingresos' })).toHaveAttribute('aria-selected', 'true')
    expect(
      screen.getByText('Todavía no tienes categorías personalizadas de ingresos.'),
    ).toBeInTheDocument()

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Ingresos' }), { key: 'ArrowRight' })
    expect(screen.getByRole('tab', { name: 'Gastos' })).toHaveAttribute('aria-selected', 'true')

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Gastos' }), { key: 'ArrowLeft' })
    expect(screen.getByRole('tab', { name: 'Ingresos' })).toHaveAttribute('aria-selected', 'true')
  })

  it('crea una categoría de ingreso desde el formulario', async () => {
    renderSection()

    fireEvent.click(screen.getByRole('tab', { name: 'Ingresos' }))
    fireEvent.change(screen.getByLabelText('Nombre de la nueva categoría de ingreso'), {
      target: { value: 'Alquileres' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Añadir' }))

    await waitFor(() =>
      expect(mocks.create).toHaveBeenCalledWith(
        expect.objectContaining({ kind: 'income', value: 'alquileres', label: 'Alquileres' }),
      ),
    )
  })

  it('edita una categoría desde su modal', async () => {
    setCategories([category()])
    renderSection()

    fireEvent.click(screen.getByRole('button', { name: 'Editar Perros' }))
    const dialog = screen.getByRole('dialog')

    fireEvent.change(within(dialog).getByLabelText('Nombre'), {
      target: { value: 'Perros y gatos' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Guardar cambios' }))

    await waitFor(() =>
      expect(mocks.update).toHaveBeenCalledWith({
        id: 'category-1',
        label: 'Perros y gatos',
        emoji: '🦴',
      }),
    )
    expect(mocks.success).toHaveBeenCalledWith({ title: 'Categoría actualizada' })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('archiva una categoría desde su modal', async () => {
    setCategories([category()])
    renderSection()

    fireEvent.click(screen.getByRole('button', { name: 'Archivar Perros' }))
    const dialog = screen.getByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Archivar' }))

    await waitFor(() => expect(mocks.archive).toHaveBeenCalledWith('category-1'))
    expect(mocks.success).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Categoría archivada' }),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('avisa si falla el archivado y mantiene el modal', async () => {
    mocks.archive.mockRejectedValue(new Error('No se pudo archivar'))
    setCategories([category()])
    renderSection()

    fireEvent.click(screen.getByRole('button', { name: 'Archivar Perros' }))
    const dialog = screen.getByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Archivar' }))

    await waitFor(() =>
      expect(mocks.error).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'No se pudo archivar la categoría' }),
      ),
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
