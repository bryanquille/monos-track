import { fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { User } from '@supabase/supabase-js'
import MovementsRegisterPage from './MovementsRegisterPage'
import { useAuthStore } from '../../auth/store/authStore'
import { renderWithQueryClient } from '../../../test/utils/queryClient'
import { makeMovement } from '../../../test/factories/movements'

const mocks = vi.hoisted(() => ({
  useCustomCategories: vi.fn(),
  refetchCategories: vi.fn(),
  useMovements: vi.fn(),
  fetchNextPage: vi.fn(),
}))

vi.mock('../../settings/hooks/useCustomCategories', () => ({
  useCustomCategories: mocks.useCustomCategories,
}))

vi.mock('../hooks/useMovements', () => ({
  useMovements: mocks.useMovements,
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

const makeMovementsQuery = (overrides: Record<string, unknown> = {}) => ({
  data: undefined,
  isPending: true,
  isError: false,
  error: null,
  hasNextPage: false,
  isFetchingNextPage: false,
  isFetchNextPageError: false,
  fetchNextPage: mocks.fetchNextPage,
  ...overrides,
})

describe('MovementsRegisterPage', () => {
  beforeEach(() => {
    mocks.useCustomCategories.mockReturnValue({
      data: [],
      isPending: false,
      isError: false,
      refetch: mocks.refetchCategories,
    })
    mocks.refetchCategories.mockReset()
    mocks.fetchNextPage.mockReset()
    mocks.useMovements.mockReturnValue(makeMovementsQuery())
    useAuthStore.setState({ user: { id: 'user-1' } as User, isLoading: false })
  })

  afterEach(() => {
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
    vi.restoreAllMocks()
  })

  it('avisa si fallan las categorías y permite reintentar', () => {
    mocks.useCustomCategories.mockReturnValue({
      data: [],
      isPending: false,
      isError: true,
      refetch: mocks.refetchCategories,
    })

    renderWithQueryClient(<MovementsRegisterPage />)

    expect(
      screen.getByText(/No se pudieron cargar tus categorías personalizadas/),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(mocks.refetchCategories).toHaveBeenCalled()
  })

  it('muestra el estado de carga de los movimientos', () => {
    renderWithQueryClient(<MovementsRegisterPage />)

    expect(screen.getByText('Cargando movimientos...')).toBeInTheDocument()
  })

  it('muestra el error inicial de carga de movimientos', () => {
    mocks.useMovements.mockReturnValue(
      makeMovementsQuery({
        isPending: false,
        isError: true,
        error: new Error('Fallo DB'),
      }),
    )

    renderWithQueryClient(<MovementsRegisterPage />)

    expect(screen.getByText('No se pudieron cargar los movimientos.')).toBeInTheDocument()
    expect(screen.getByText('Fallo DB')).toBeInTheDocument()
  })

  it('muestra el estado vacío', () => {
    mocks.useMovements.mockReturnValue(
      makeMovementsQuery({
        data: { pages: [{ items: [], totalCount: 0, nextPage: null }], pageParams: [0] },
        isPending: false,
      }),
    )

    renderWithQueryClient(<MovementsRegisterPage />)

    expect(screen.getByText('No hay movimientos registrados todavía.')).toBeInTheDocument()
  })

  it('cablea detalles, edición y borrado desde la lista', () => {
    mocks.useMovements.mockReturnValue(
      makeMovementsQuery({
        data: {
          pages: [{ items: [makeMovement()], totalCount: 1, nextPage: null }],
          pageParams: [0],
        },
        isPending: false,
      }),
    )

    renderWithQueryClient(<MovementsRegisterPage />)

    const detailButtons = screen.getAllByRole('button', {
      name: 'Ver detalles de Alimentación del 12-Dic-2026',
    })
    fireEvent.click(detailButtons[0])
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

  it('pide la siguiente página al pulsar cargar más', () => {
    const firstPageItems = Array.from({ length: 10 }, (_, index) =>
      makeMovement({
        id: `movement-${index}`,
        description: `Movimiento ${index}`,
        movement_date: `2026-12-${String(12 - index).padStart(2, '0')}`,
      }),
    )
    mocks.useMovements.mockReturnValue(
      makeMovementsQuery({
        data: {
          pages: [{ items: firstPageItems, totalCount: 12, nextPage: 1 }],
          pageParams: [0],
        },
        isPending: false,
        hasNextPage: true,
      }),
    )

    renderWithQueryClient(<MovementsRegisterPage />)

    expect(screen.getByText('Mostrando 10 de 12')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Cargar más movimientos (10 de 12)' }))

    expect(mocks.fetchNextPage).toHaveBeenCalledTimes(1)
  })

  it('muestra el error de una página adicional sin ocultar la lista', () => {
    mocks.useMovements.mockReturnValue(
      makeMovementsQuery({
        data: {
          pages: [{ items: [makeMovement()], totalCount: 2, nextPage: 1 }],
          pageParams: [0],
        },
        isPending: false,
        isError: true,
        isFetchNextPageError: true,
        error: new Error('Sin red'),
        hasNextPage: true,
      }),
    )

    renderWithQueryClient(<MovementsRegisterPage />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'No se pudieron cargar más movimientos. Sin red',
    )
    expect(
      screen.getAllByRole('button', { name: 'Editar Alimentación del 12-Dic-2026' }),
    ).toHaveLength(2)
  })

  it('muestra el botón para volver arriba al entrar en la lista y enfoca el título', () => {
    mocks.useMovements.mockReturnValue(
      makeMovementsQuery({
        data: {
          pages: [{ items: [makeMovement()], totalCount: 1, nextPage: null }],
          pageParams: [0],
        },
        isPending: false,
      }),
    )
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 800 })
    const { container } = renderWithQueryClient(<MovementsRegisterPage />)
    const listSection = container.querySelectorAll('section')[1]
    vi.spyOn(listSection, 'getBoundingClientRect').mockReturnValue({ top: -120 } as DOMRect)

    fireEvent.scroll(window)

    const button = screen.getByRole('button', { name: 'Volver arriba' })
    expect(button).toHaveClass('fixed', 'z-30')
    fireEvent.click(button)

    expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
    expect(screen.getByRole('heading', { level: 1, name: 'Registrar Movimiento' })).toHaveFocus()
  })
})
