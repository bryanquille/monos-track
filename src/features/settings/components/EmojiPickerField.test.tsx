import type { ComponentProps } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { EmojiClickData, EmojiRenderProps, PickerProps } from 'emoji-picker-react'
import { useTheme } from '../../../shared/stores/themeStore'
import type { CustomCategory } from '../types/settingsTypes'
import EmojiPickerField from './EmojiPickerField'

const pickerState = vi.hoisted(() => ({
  props: null as PickerProps | null,
}))

vi.mock('emoji-picker-react', () => ({
  default: (props: PickerProps) => {
    pickerState.props = props

    const selectEmoji = (emoji: string) => {
      props.onEmojiClick?.({ emoji } as EmojiClickData, new MouseEvent('click'))
    }

    const customEmojiProps = (emoji: string, label: string) =>
      ({
        type: 'button',
        className: 'epr-emoji',
        'aria-label': label,
        onClick: () => selectEmoji(emoji),
        emoji: {
          isActive: false,
          unified: '1f43e',
          names: [label],
          emoji,
          isCustom: false,
          hasVariations: false,
        },
      }) as unknown as EmojiRenderProps

    const CustomEmoji = props.components?.Emoji

    return (
      <div data-testid="emoji-picker-mock">
        <button type="button" onClick={() => selectEmoji('😀')}>
          Seleccionar 😀
        </button>
        <button type="button" onClick={() => selectEmoji('🐾')}>
          Seleccionar 🐾
        </button>
        {CustomEmoji ? (
          <>
            <CustomEmoji {...customEmojiProps('🐾', 'paw prints')}>🐾</CustomEmoji>
            <CustomEmoji {...customEmojiProps('🐱', 'cat face')}>🐱</CustomEmoji>
          </>
        ) : null}
      </div>
    )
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
  emoji: '🐾',
  created_at: '2026-12-10T10:00:00.000Z',
  archived_at: null,
  ...overrides,
})

type EmojiPickerFieldProps = ComponentProps<typeof EmojiPickerField>

const renderField = (props: Partial<EmojiPickerFieldProps> = {}) => {
  const onChange = props.onChange ?? vi.fn()
  render(
    <EmojiPickerField
      id="category-expense-emoji"
      kind="expense"
      value=""
      customCategories={[]}
      {...props}
      onChange={onChange}
    />,
  )
  return { onChange }
}

const openPicker = async () => {
  fireEvent.click(screen.getByRole('button', { name: 'Emoji' }))
  await screen.findByTestId('emoji-picker-mock')
}

describe('EmojiPickerField', () => {
  beforeEach(() => {
    useTheme.setState({ isDark: false })
    pickerState.props = null
  })

  it('abre el selector con etiquetas en español, tema y panel responsive', async () => {
    renderField()

    const trigger = screen.getByRole('button', { name: 'Emoji' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveTextContent('Elegir emoji')

    fireEvent.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const panel = screen.getByRole('dialog', { name: 'Selector de emoji' })
    expect(panel).toHaveClass(
      'left-0',
      'right-0',
      'sm:left-auto',
      'sm:right-0',
      'sm:w-[min(22rem,calc(100vw-2rem))]',
      'z-30',
      'bg-white',
      'dark:bg-tertiary-dark',
    )
    expect(panel).not.toHaveClass('z-50')

    await screen.findByTestId('emoji-picker-mock')

    expect(pickerState.props).toMatchObject({
      cssLayer: 'epr',
      className: 'emoji-picker',
      colorScheme: 'light',
      width: '100%',
      height: 380,
      lazyLoadEmojis: true,
      autoFocusSearch: false,
      skinTonesDisabled: true,
      previewConfig: { showPreview: false },
      labels: {
        searchPlaceholder: 'Buscar emoji...',
        searchLabel: 'Buscar emoji',
        searchClear: 'Borrar búsqueda',
      },
    })

    fireEvent.click(trigger)
    expect(screen.queryByRole('dialog', { name: 'Selector de emoji' })).not.toBeInTheDocument()
  })

  it('permite alinear el panel a la izquierda dentro de un modal', async () => {
    renderField({ panelClassName: 'sm:left-0 sm:right-auto' })

    await openPicker()
    const panel = screen.getByRole('dialog', { name: 'Selector de emoji' })

    expect(panel).toHaveClass('sm:left-0', 'sm:right-auto')
    expect(panel).not.toHaveClass('sm:left-auto', 'sm:right-0')
  })

  it('adapta colorScheme al tema oscuro', async () => {
    useTheme.setState({ isDark: true })
    renderField()

    await openPicker()

    expect(pickerState.props?.colorScheme).toBe('dark')
  })

  it('cierra con Escape y al pulsar fuera, pero no dentro del panel', async () => {
    renderField()
    await openPicker()

    const panel = screen.getByRole('dialog', { name: 'Selector de emoji' })
    fireEvent.pointerDown(panel)
    expect(panel).toBeInTheDocument()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog', { name: 'Selector de emoji' })).not.toBeInTheDocument()

    await openPicker()
    expect(screen.getByRole('dialog', { name: 'Selector de emoji' })).toBeInTheDocument()

    fireEvent.pointerDown(document.body)
    expect(screen.queryByRole('dialog', { name: 'Selector de emoji' })).not.toBeInTheDocument()
  })

  it('selecciona emojis disponibles, cierra y bloquea los ya usados', async () => {
    const { onChange } = renderField({ customCategories: [category()] })
    await openPicker()

    const usedCell = screen.getByRole('button', { name: 'paw prints (ya está en uso)' })
    expect(usedCell).toBeDisabled()
    expect(usedCell).toHaveClass('cursor-not-allowed', 'opacity-25')

    fireEvent.click(usedCell)
    expect(onChange).not.toHaveBeenCalled()

    const freeCell = screen.getByRole('button', { name: 'cat face' })
    expect(freeCell).toBeEnabled()

    fireEvent.click(freeCell)
    expect(onChange).toHaveBeenCalledWith('🐱')
    expect(screen.queryByRole('dialog', { name: 'Selector de emoji' })).not.toBeInTheDocument()

    await openPicker()
    fireEvent.click(screen.getByRole('button', { name: 'Seleccionar 🐾' }))
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('dialog', { name: 'Selector de emoji' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Seleccionar 😀' }))
    expect(onChange).toHaveBeenLastCalledWith('😀')
    expect(screen.queryByRole('dialog', { name: 'Selector de emoji' })).not.toBeInTheDocument()
  })

  it('muestra el emoji seleccionado y el error del campo', () => {
    renderField({ value: '🐾', error: 'Elige un emoji para la categoría' })

    expect(screen.getByText('🐾')).toBeInTheDocument()
    expect(screen.getByText('Cambiar emoji')).toBeInTheDocument()

    const trigger = screen.getByRole('button', { name: 'Emoji' })
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveAttribute('aria-describedby', 'category-expense-emoji-error')
    expect(screen.getByRole('alert')).toHaveTextContent('Elige un emoji para la categoría')
  })
})
