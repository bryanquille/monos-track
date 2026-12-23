import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, Plus } from 'lucide-react'
import { useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from '../../../shared/stores/toastStore'
import { cn } from '../../../shared/utils/cn'
import { createCustomCategorySchema, type CustomCategoryFormData } from '../schemas/settingsSchemas'
import type { CategoryKind, CustomCategory, NewCustomCategory } from '../types/settingsTypes'
import { pickCategoryColor } from '../utils/categoryColors'
import {
  findDuplicateCategory,
  getActiveCategories,
  isEmojiUsed,
  normalizeEmoji,
  slugifyCategory,
} from '../utils/categorySlug'
import { getErrorMessage } from '../utils/settingsErrors'
import {
  settingsErrorClassName,
  settingsInputClassName,
  settingsPrimaryButtonClassName,
} from '../utils/settingsStyles'
import EmojiPickerField from './EmojiPickerField'

interface CategoryFormProps {
  kind: CategoryKind
  categories: CustomCategory[]
  isPending: boolean
  onCreate: (input: NewCustomCategory) => Promise<void>
}

function CategoryForm({ kind, categories, isPending, onCreate }: CategoryFormProps) {
  const schema = useMemo(() => createCustomCategorySchema(kind), [kind])

  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors },
  } = useForm<CustomCategoryFormData>({
    resolver: zodResolver(schema),
    defaultValues: { label: '', emoji: '' },
  })

  const onSubmit = async (data: CustomCategoryFormData) => {
    const label = data.label.trim()
    const value = slugifyCategory(label)
    const emoji = kind === 'expense' ? normalizeEmoji(data.emoji) : ''

    if (!value) {
      setError('label', { message: 'El nombre debe contener letras o números' })
      return
    }

    const duplicate = findDuplicateCategory(kind, label, categories)

    if (duplicate.type === 'builtin') {
      setError('label', { message: 'Ya existe una categoría integrada con ese nombre' })
      return
    }

    if (duplicate.type === 'custom') {
      setError('label', {
        message: duplicate.archived
          ? 'Ese nombre pertenece a una categoría archivada. Los nombres archivados no se reutilizan.'
          : 'Ya existe una categoría con ese nombre',
      })
      return
    }

    if (isEmojiUsed(kind, emoji, categories)) {
      setError('emoji', { message: 'Ese emoji ya está en uso por otra categoría' })
      return
    }

    const categoryCount = getActiveCategories(kind, categories).length
    const color = kind === 'expense' ? pickCategoryColor(categoryCount) : undefined

    try {
      await onCreate({
        kind,
        value,
        label,
        color: color?.color,
        border: color?.border,
        emoji: kind === 'expense' ? emoji : null,
      })
      reset({ label: '', emoji: '' })
      toast.success({
        title: 'Categoría creada',
        description: `“${label}” ya está disponible en tu lista.`,
      })
    } catch (error) {
      setError('root', {
        message: getErrorMessage(error, 'No se pudo crear la categoría.'),
      })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-2" noValidate>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor={`category-${kind}`} className="sr-only">
            Nombre de la nueva categoría de {kind === 'expense' ? 'gasto' : 'ingreso'}
          </label>
          <input
            id={`category-${kind}`}
            type="text"
            placeholder={
              kind === 'expense' ? 'Ej. Mascotas, Viajes...' : 'Ej. Bonos, Alquileres...'
            }
            aria-invalid={Boolean(errors.label)}
            aria-describedby={errors.label ? `category-${kind}-error` : undefined}
            className={settingsInputClassName}
            {...register('label')}
          />
        </div>

        {kind === 'expense' && (
          <Controller
            control={control}
            name="emoji"
            render={({ field }) => (
              <EmojiPickerField
                id={`category-${kind}-emoji`}
                kind={kind}
                value={field.value ?? ''}
                customCategories={categories}
                error={errors.emoji?.message}
                onChange={field.onChange}
              />
            )}
          />
        )}

        <button
          type="submit"
          disabled={isPending}
          className={cn(settingsPrimaryButtonClassName, 'sm:self-start')}
        >
          {isPending ? (
            <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
          ) : (
            <Plus size={18} aria-hidden="true" />
          )}
          Añadir
        </button>
      </div>

      {errors.label && (
        <p id={`category-${kind}-error`} role="alert" className={settingsErrorClassName}>
          {errors.label.message}
        </p>
      )}
      {errors.root?.message && (
        <p role="alert" className={settingsErrorClassName}>
          {errors.root.message}
        </p>
      )}
    </form>
  )
}

export default CategoryForm
