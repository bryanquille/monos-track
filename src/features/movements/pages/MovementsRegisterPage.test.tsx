import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { User } from '@supabase/supabase-js'
import MovementsRegisterPage from './MovementsRegisterPage'
import { supabase } from '../../../shared/lib/supabase'
import { useAuthStore } from '../../auth/store/authStore'
import { renderWithQueryClient } from '../../../test/utils/queryClient'
import { createSupabaseQueryMock } from '../../../test/mocks/supabase'
import { makeMovement } from '../../../test/factories/movements'

const mocks = vi.hoisted(() => ({
  useCustomCategories: vi.fn(),
  refetchCategories: vi.fn(),
}))

vi.mock('../../settings/hooks/useCustomCategories', () => ({
  useCustomCategories: mocks.useCustomCategories,
}))

vi.mock('../components/MovementDetailsModal', () => ({
  default: () => <div>details-modal</div>,
}))

vi.mock('../components/MovementEditModal', () => ({
  default: () => <div>edit-modal</div>,
}))

vi.mock('../components/MovementDeleteModal', () => ({
  default: () => <div>delete-modal</div>,
}))

describe('MovementsRegisterPage', () => {
  let query: ReturnType<typeof createSupabaseQueryMock>

  beforeEach(() => {
    query = createSupabaseQueryMock()
    vi.spyOn(supabase, 'from').mockReturnValue(query as never)
    mocks.useCustomCategories.mockReturnValue({
      data: [],
      isPending: false,
      isError: false,
      refetch: mocks.refetchCategories,
    })
    mocks.refetchCategories.mockReset()
    useAuthStore.setState({ user: { id: 'user-1' } as User, isLoading: false })
  })

  it('avisa si fallan las categorías y permite reintentar', () => {
    mocks.useCustomCategories.mockReturnValue({
      data: [],
      isPending: false,
      isError: true,
      refetch: mocks.refetchCategories,
    })
    query.order.mockResolvedValue({ data: [], error: null })

    renderWithQueryClient(<MovementsRegisterPage />)

    expect(
      screen.getByText(/No se pudieron cargar tus categorías personalizadas/),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(mocks.refetchCategories).toHaveBeenCalled()
  })

  it('muestra el estado de carga de los movimientos', async () => {
    query.order.mockReturnValue(new Promise(() => {}))

    renderWithQueryClient(<MovementsRegisterPage />)

    expect(await screen.findByText('Cargando movimientos...')).toBeInTheDocument()
  })

  it('muestra el error de carga de movimientos', async () => {
    query.order.mockResolvedValue({ data: null, error: { message: 'Fallo DB' } })

    renderWithQueryClient(<MovementsRegisterPage />)

    await waitFor(() =>
      expect(screen.getByText('No se pudieron cargar los movimientos.')).toBeInTheDocument(),
    )
    expect(screen.getByText('Fallo DB')).toBeInTheDocument()
  })

  it('muestra el estado vacío', async () => {
    query.order.mockResolvedValue({ data: [], error: null })

    renderWithQueryClient(<MovementsRegisterPage />)

    expect(await screen.findByText('No hay movimientos registrados todavía.')).toBeInTheDocument()
  })

  it('cablea detalles, edición y borrado desde la lista', async () => {
    query.order.mockResolvedValue({ data: [makeMovement()], error: null })

    renderWithQueryClient(<MovementsRegisterPage />)

    const detailButton = await screen.findAllByRole('button', {
      name: 'Ver detalles de Alimentación del 12-Dic-2026',
    })
    fireEvent.click(detailButton[0])
    expect(screen.getByText('details-modal')).toBeInTheDocument()

    const editButtons = screen.getAllByRole('button', {
      name: 'Editar Alimentación del 12-Dic-2026',
    })
    fireEvent.click(editButtons[0])
    expect(screen.getByText('edit-modal')).toBeInTheDocument()

    const deleteButtons = screen.getAllByRole('button', {
      name: 'Eliminar Alimentación del 12-Dic-2026',
    })
    fireEvent.click(deleteButtons[0])
    expect(screen.getByText('delete-modal')).toBeInTheDocument()
  })
})
