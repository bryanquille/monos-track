import { useState } from 'react'
import { LoaderCircle, Tag } from 'lucide-react'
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

  const { data: categories = [], isLoading, isError } = useCustomCategories(user?.id)
  const createCategory = useCreateCustomCategory(user?.id)

  const filteredCategories = categories.filter((category) => category.kind === kind)

  const handleCreate = async (input: NewCustomCategory) => {
    await createCategory.mutateAsync(input)
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h3 className="font-medium">Categorías personalizadas</h3>
        <p className="mt-1 text-sm opacity-70">
          Añade categorías propias para clasificar mejor tus gastos e ingresos.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Tipo de categoría"
        className="inline-flex w-fit gap-1 rounded-lg border border-secondary-light/20 bg-white/50 p-1 dark:border-neutral-light/20 dark:bg-primary-dark/40"
      >
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={kind === tab.value}
            onClick={() => setKind(tab.value)}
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
        ) : filteredCategories.length === 0 ? (
          <p className="rounded-lg border border-dashed border-secondary-light/30 px-4 py-6 text-center text-sm opacity-60 dark:border-neutral-light/20">
            Todavía no tienes categorías personalizadas de{' '}
            {kind === 'expense' ? 'gastos' : 'ingresos'}.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {filteredCategories.map((category) => (
              <li
                key={category.id}
                className="flex items-center gap-3 rounded-lg border border-secondary-light/15 bg-white/50 px-3 py-2 dark:border-neutral-light/10 dark:bg-primary-dark/30"
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{
                    backgroundColor: category.color ?? '#94a3b8',
                    borderColor: category.border ?? '#64748b',
                  }}
                  aria-hidden="true"
                />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium">{category.label}</span>
                  <span className="truncate text-xs opacity-60">{category.value}</span>
                </span>
                <Tag size={16} className="ml-auto shrink-0 opacity-40" aria-hidden="true" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default CustomCategoriesSection
