import { useState, type KeyboardEvent } from 'react'
import { Archive, LoaderCircle, PencilLine, Tag, TriangleAlert } from 'lucide-react'
import { toast } from '../../../shared/stores/toastStore'
import { cn } from '../../../shared/utils/cn'
import { useAuthStore } from '../../auth/store/authStore'
import { useArchiveCustomCategory } from '../hooks/useArchiveCustomCategory'
import { useCreateCustomCategory } from '../hooks/useCreateCustomCategory'
import { useCustomCategories } from '../hooks/useCustomCategories'
import { useUpdateCustomCategory } from '../hooks/useUpdateCustomCategory'
import type {
  CategoryKind,
  CustomCategory,
  NewCustomCategory,
  UpdateCustomCategoryInput,
} from '../types/settingsTypes'
import { getActiveCategories, isCategoryActive } from '../utils/categorySlug'
import { getErrorMessage } from '../utils/settingsErrors'
import CategoryArchiveModal from './CategoryArchiveModal'
import CategoryEditModal from './CategoryEditModal'
import CategoryForm from './CategoryForm'

const tabs: Array<{ value: CategoryKind; label: string }> = [
  { value: 'expense', label: 'Gastos' },
  { value: 'income', label: 'Ingresos' },
]

interface CategoryRowProps {
  category: CustomCategory
  archived?: boolean
  onEdit?: (category: CustomCategory) => void
  onArchive?: (category: CustomCategory) => void
}

function CategoryRow({ category, archived = false, onEdit, onArchive }: CategoryRowProps) {
  const missingEmoji = category.kind === 'expense' && !category.emoji && !archived

  return (
    <li
      className={cn(
        'flex items-center gap-2 rounded-lg border px-3 py-2 sm:gap-3',
        'border-secondary-light/15 bg-white/50 dark:border-neutral-light/10 dark:bg-primary-dark/30',
        archived && 'opacity-70',
      )}
    >
      <span
        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-xl"
        style={{
          backgroundColor: `${category.color ?? '#94a3b8'}22`,
          color: category.color ?? '#94a3b8',
        }}
        aria-hidden="true"
      >
        {category.emoji ?? <Tag size={16} />}
      </span>

      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex flex-wrap items-center gap-2">
          <span className="min-w-0 truncate text-sm font-medium">{category.label}</span>
          {archived && (
            <span className="rounded-full bg-secondary-light/10 px-2 py-0.5 text-xs dark:bg-neutral-dark/10">
              Archivada
            </span>
          )}
          {missingEmoji && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-700 dark:text-amber-300">
              <TriangleAlert size={12} aria-hidden="true" />
              Falta emoji
            </span>
          )}
        </span>
        <span className="truncate text-xs opacity-60">{category.value}</span>
      </span>

      {!archived && (
        <span className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit?.(category)}
            aria-label={missingEmoji ? 'Asignar emoji' : `Editar ${category.label}`}
            title={missingEmoji ? 'Asignar emoji' : 'Editar'}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-amber-600 transition-colors hover:bg-amber-500/10 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none dark:text-amber-400"
          >
            <PencilLine size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onArchive?.(category)}
            aria-label={`Archivar ${category.label}`}
            title="Archivar"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-red-500 transition-colors hover:bg-red-500/10 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none"
          >
            <Archive size={17} aria-hidden="true" />
          </button>
        </span>
      )}
    </li>
  )
}

function CustomCategoriesSection() {
  const user = useAuthStore((state) => state.user)
  const [kind, setKind] = useState<CategoryKind>('expense')
  const [editingCategory, setEditingCategory] = useState<CustomCategory | null>(null)
  const [archivingCategory, setArchivingCategory] = useState<CustomCategory | null>(null)

  const { data: categories = [], isLoading, isError } = useCustomCategories(user?.id)
  const createCategory = useCreateCustomCategory(user?.id)
  const updateCategory = useUpdateCustomCategory(user?.id)
  const archiveCategory = useArchiveCustomCategory(user?.id)

  const activeCategories = getActiveCategories(kind, categories)
  const archivedCategories = categories.filter(
    (category) => category.kind === kind && !isCategoryActive(category),
  )

  const handleCreate = async (input: NewCustomCategory) => {
    await createCategory.mutateAsync(input)
  }

  const handleUpdate = async (input: UpdateCustomCategoryInput) => {
    await updateCategory.mutateAsync(input)
    setEditingCategory(null)
    toast.success({ title: 'Categoría actualizada' })
  }

  const handleArchive = async () => {
    if (!archivingCategory) return

    try {
      await archiveCategory.mutateAsync(archivingCategory.id)
      setArchivingCategory(null)
      toast.success({
        title: 'Categoría archivada',
        description: 'Los movimientos anteriores conservan su nombre y emoji.',
      })
    } catch (error) {
      toast.error({
        title: 'No se pudo archivar la categoría',
        description: getErrorMessage(error, 'Inténtalo de nuevo.'),
      })
      throw error
    }
  }

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return

    event.preventDefault()
    const delta = event.key === 'ArrowRight' ? 1 : -1
    const next = tabs[(index + delta + tabs.length) % tabs.length]
    setKind(next.value)
    document.getElementById(`category-tab-${next.value}`)?.focus()
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h3 className="font-medium">Categorías personalizadas</h3>
        <p className="mt-1 text-sm opacity-70">
          Añade categorías propias con emoji para clasificar mejor tus gastos e ingresos.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Tipo de categoría"
        className="inline-flex w-fit gap-1 rounded-lg border border-secondary-light/20 bg-white/50 p-1 dark:border-neutral-light/20 dark:bg-primary-dark/40"
      >
        {tabs.map((tab, index) => (
          <button
            key={tab.value}
            id={`category-tab-${tab.value}`}
            type="button"
            role="tab"
            aria-selected={kind === tab.value}
            aria-controls={`category-panel-${tab.value}`}
            tabIndex={kind === tab.value ? 0 : -1}
            onClick={() => setKind(tab.value)}
            onKeyDown={(event) => handleTabKeyDown(event, index)}
            className={cn(
              'rounded-md px-4 py-2 text-sm font-medium transition-colors',
              kind === tab.value
                ? 'bg-primary text-white'
                : 'text-secondary-light/70 hover:bg-primary/10 dark:text-neutral-dark/70',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        id={`category-panel-${kind}`}
        role="tabpanel"
        aria-labelledby={`category-tab-${kind}`}
        className="flex flex-col gap-3"
      >
        <CategoryForm
          key={kind}
          kind={kind}
          categories={categories}
          isPending={createCategory.isPending}
          onCreate={handleCreate}
        />

        <div aria-live="polite">
          {isLoading ? (
            <div className="flex items-center gap-2 py-3 text-sm opacity-70">
              <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
              Cargando categorías...
            </div>
          ) : isError ? (
            <p
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/5 px-4 py-6 text-center text-sm text-red-600 dark:text-red-400"
            >
              No se pudieron cargar tus categorías. Inténtalo de nuevo más tarde.
            </p>
          ) : activeCategories.length === 0 && archivedCategories.length === 0 ? (
            <p className="rounded-lg border border-dashed border-secondary-light/30 px-4 py-6 text-center text-sm opacity-60 dark:border-neutral-light/20">
              Todavía no tienes categorías personalizadas de{' '}
              {kind === 'expense' ? 'gastos' : 'ingresos'}.
            </p>
          ) : (
            <>
              {activeCategories.length > 0 ? (
                <ul className="flex flex-col gap-2">
                  {activeCategories.map((category) => (
                    <CategoryRow
                      key={category.id}
                      category={category}
                      onEdit={setEditingCategory}
                      onArchive={setArchivingCategory}
                    />
                  ))}
                </ul>
              ) : (
                <p className="rounded-lg border border-dashed border-secondary-light/30 px-4 py-4 text-center text-sm opacity-60 dark:border-neutral-light/20">
                  No hay categorías activas de {kind === 'expense' ? 'gastos' : 'ingresos'}.
                </p>
              )}

              {archivedCategories.length > 0 && (
                <details className="rounded-lg border border-secondary-light/15 px-3 py-2 dark:border-neutral-light/10">
                  <summary className="cursor-pointer text-sm font-medium">
                    Archivadas ({archivedCategories.length})
                  </summary>
                  <p className="mt-2 text-xs opacity-60">
                    No aparecen en formularios nuevos. Sus nombres y emojis siguen reservados.
                  </p>
                  <ul className="mt-2 flex flex-col gap-2">
                    {archivedCategories.map((category) => (
                      <CategoryRow key={category.id} category={category} archived />
                    ))}
                  </ul>
                </details>
              )}
            </>
          )}
        </div>
      </div>

      {editingCategory && (
        <CategoryEditModal
          category={editingCategory}
          categories={categories}
          isPending={updateCategory.isPending}
          onClose={() => setEditingCategory(null)}
          onSave={handleUpdate}
        />
      )}

      {archivingCategory && (
        <CategoryArchiveModal
          category={archivingCategory}
          isPending={archiveCategory.isPending}
          onClose={() => setArchivingCategory(null)}
          onConfirm={handleArchive}
        />
      )}
    </div>
  )
}

export default CustomCategoriesSection
