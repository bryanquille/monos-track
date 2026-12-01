import { useState } from 'react'
import { Tag } from 'lucide-react'
import {
  EmptyState,
  ErrorState,
  Skeleton,
  Surface,
} from '../../../shared/components/ui'
import { cn } from '../../../shared/utils/cn'
import { useAuthStore } from '../../auth/store/authStore'
import { useCreateCustomCategory } from '../hooks/useCreateCustomCategory'
import { useCustomCategories } from '../hooks/useCustomCategories'
import type { CategoryKind, NewCustomCategory } from '../types/settingsTypes'
import CategoryForm from './CategoryForm'

const tabs: Array<{ value: CategoryKind; label: string }> = [
  { value: 'expense', label: 'Gastos' },
  { value: 'income', label: 'Ingresos' },
]

function CustomCategoriesSection() {
  const user = useAuthStore((state) => state.user)
  const [kind, setKind] = useState<CategoryKind>('expense')

  const {
    data: categories = [],
    isLoading,
    isError,
    refetch,
  } = useCustomCategories(user?.id)
  const createCategory = useCreateCustomCategory(user?.id)

  const filteredCategories = categories.filter((category) => category.kind === kind)

  const handleCreate = async (input: NewCustomCategory) => {
    await createCategory.mutateAsync(input)
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h3 className="font-medium">Categorías personalizadas</h3>
        <p className="mt-1 text-sm text-gray-text dark:text-neutral-light/80">
          Añade categorías propias para clasificar mejor tus gastos e ingresos.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Tipo de categoría"
        className="inline-flex w-fit gap-1 rounded-lg border border-neutral-light/70 bg-blue-50/60 p-1 dark:border-white/10 dark:bg-white/[0.03]"
      >
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={kind === tab.value}
            onClick={() => setKind(tab.value)}
            className={cn(
              'h-9 rounded-md px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
              kind === tab.value
                ? 'bg-primary text-white'
                : 'text-gray-text hover:bg-white hover:text-secondary-light dark:text-neutral-light/80 dark:hover:bg-white/5 dark:hover:text-neutral-dark',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <CategoryForm
        key={kind}
        kind={kind}
        categories={categories}
        isPending={createCategory.isPending}
        onCreate={handleCreate}
      />

      <div aria-live="polite">
        {isLoading ? (
          <div className="flex flex-col gap-2">
            <p className="sr-only">Cargando categorías...</p>
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : isError ? (
          <ErrorState
            title="No se pudieron cargar tus categorías"
            message="Revisa tu conexión e inténtalo de nuevo."
            onRetry={() => void refetch()}
          />
        ) : filteredCategories.length === 0 ? (
          <EmptyState
            icon={<Tag size={18} aria-hidden="true" />}
            title="Sin categorías todavía"
            description={`Crea tu primera categoría de ${
              kind === 'expense' ? 'gastos' : 'ingresos'
            } con el formulario de arriba.`}
          />
        ) : (
          <ul className="flex flex-col gap-2">
            {filteredCategories.map((category) => (
              <li key={category.id}>
                <Surface
                  padding="none"
                  className="flex items-center gap-3 px-3 py-2.5"
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border"
                    style={{
                      backgroundColor: category.color ?? '#94a3b8',
                      borderColor: category.border ?? '#64748b',
                    }}
                    aria-hidden="true"
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium">{category.label}</span>
                    <span className="truncate text-xs text-gray-text dark:text-neutral-light/80">
                      {category.value}
                    </span>
                  </span>
                  <Tag
                    size={16}
                    className="ml-auto shrink-0 text-gray-text dark:text-neutral-light/60"
                    aria-hidden="true"
                  />
                </Surface>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default CustomCategoriesSection
