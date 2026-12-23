import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { LoaderCircle, Smile } from 'lucide-react'
import { cn } from '../../../shared/utils/cn'
import { useTheme } from '../../../shared/stores/themeStore'
import type { CategoryKind, CustomCategory } from '../types/settingsTypes'
import { getUsedEmojis, isEmojiUsed, normalizeEmoji } from '../utils/categorySlug'
import type { EmojiRenderProps, PickerLabels } from 'emoji-picker-react'

const EmojiPicker = lazy(() => import('emoji-picker-react'))

const EMOJI_PICKER_HEIGHT = 380
const EMOJI_PICKER_PREVIEW_CONFIG = { showPreview: false }
const EMOJI_PICKER_LABELS: Partial<PickerLabels> = {
  searchPlaceholder: 'Buscar emoji...',
  searchLabel: 'Buscar emoji',
  searchClear: 'Borrar búsqueda',
  searchResultsNone: 'Sin resultados',
  searchResultsOne: '1 resultado',
  searchResultsMany: '%n resultados',
  categoryNavigation: 'Categorías de emojis',
  reactions: 'Reacciones',
  expandReactions: 'Mostrar todos los emojis',
  loading: 'Cargando emojis...',
  loadingError: 'No se pudieron cargar los emojis.',
  retryLoading: 'Reintentar',
  skinToneNeutral: 'Tono neutro',
  skinToneLight: 'Tono claro',
  skinToneMediumLight: 'Tono medio claro',
  skinToneMedium: 'Tono medio',
  skinToneMediumDark: 'Tono medio oscuro',
  skinToneDark: 'Tono oscuro',
}

interface EmojiPickerFieldProps {
  id: string
  kind: CategoryKind
  value: string
  customCategories: CustomCategory[]
  excludeId?: string
  onChange: (emoji: string) => void
  error?: string
  panelClassName?: string
}

function EmojiPickerField({
  id,
  kind,
  value,
  customCategories,
  excludeId,
  onChange,
  error,
  panelClassName,
}: EmojiPickerFieldProps) {
  const { isDark } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const usedEmojis = useMemo(
    () => getUsedEmojis(kind, customCategories, excludeId),
    [kind, customCategories, excludeId],
  )

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const components = useMemo(
    () => ({
      Emoji: ({ emoji, children, ...props }: EmojiRenderProps) => {
        const isUsed = usedEmojis.has(normalizeEmoji(emoji.emoji))

        return (
          <button
            {...props}
            disabled={isUsed}
            aria-label={
              isUsed
                ? `${props['aria-label'] ?? emoji.names[0] ?? 'Emoji'} (ya está en uso)`
                : props['aria-label']
            }
            className={cn(props.className, isUsed && 'cursor-not-allowed opacity-25')}
          >
            {children}
          </button>
        )
      },
    }),
    [usedEmojis],
  )

  return (
    <div className="relative flex flex-col gap-1" ref={containerRef}>
      <span className="text-sm font-medium" id={`${id}-label`}>
        Emoji
      </span>
      <button
        type="button"
        id={id}
        aria-labelledby={`${id}-label`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={`${id}-panel`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onClick={() => setIsOpen((open) => !open)}
        className={cn(
          'inline-flex w-fit items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors',
          'border-secondary-light/30 bg-white/60 hover:bg-primary/5',
          'dark:border-neutral-light/20 dark:bg-primary-dark/40 dark:hover:bg-primary/10',
          error && 'border-red-500',
        )}
      >
        <span className="grid h-7 w-7 place-items-center rounded-md bg-neutral-light/20 text-lg dark:bg-neutral-dark/10">
          {value ? (
            <span aria-hidden="true">{value}</span>
          ) : (
            <Smile size={18} className="opacity-50" aria-hidden="true" />
          )}
        </span>
        <span className="text-sm">{value ? 'Cambiar emoji' : 'Elegir emoji'}</span>
      </button>

      {isOpen && (
        <div
          id={`${id}-panel`}
          role="dialog"
          aria-label="Selector de emoji"
          className={cn(
            'absolute top-full left-0 right-0 z-30 mt-2 overflow-hidden rounded-xl border shadow-xl sm:left-auto sm:right-0 sm:w-[min(22rem,calc(100vw-2rem))]',
            'border-secondary-light/20 bg-white dark:border-neutral-light/20 dark:bg-tertiary-dark',
            panelClassName,
          )}
        >
          <Suspense
            fallback={
              <div
                className="flex items-center justify-center gap-2 text-sm text-gray-text dark:text-neutral-light"
                style={{ height: EMOJI_PICKER_HEIGHT }}
              >
                <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
                Cargando emojis...
              </div>
            }
          >
            <EmojiPicker
              cssLayer="epr"
              className="emoji-picker"
              colorScheme={isDark ? 'dark' : 'light'}
              width="100%"
              height={EMOJI_PICKER_HEIGHT}
              lazyLoadEmojis
              autoFocusSearch={false}
              skinTonesDisabled
              previewConfig={EMOJI_PICKER_PREVIEW_CONFIG}
              labels={EMOJI_PICKER_LABELS}
              components={components}
              onEmojiClick={(emojiData) => {
                if (isEmojiUsed(kind, emojiData.emoji, customCategories, excludeId)) return
                onChange(emojiData.emoji)
                setIsOpen(false)
              }}
            />
          </Suspense>
        </div>
      )}

      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  )
}

export default EmojiPickerField
