import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, Plus } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { sileo } from 'sileo'
import { cn } from '../../../shared/utils/cn'
import {
  customCategorySchema,
  type CustomCategoryFormData,
} from '../schemas/settingsSchemas'
import type {
  CategoryKind,
  CustomCategory,
  NewCustomCategory,
} from '../types/settingsTypes'
import { pickCategoryColor } from '../utils/categoryColors'
import { isDuplicateCategory, slugifyCategory } from '../utils/categorySlug'
import { getErrorMessage } from '../utils/settingsErrors'
import {
  settingsErrorClassName,
  settingsInputClassName,
  settingsPrimaryButtonClassName,
} from '../utils/settingsStyles'

interface CategoryFormProps {
  kind: CategoryKind
  categories: CustomCategory[]
  isPending: boolean
  onCreate: (input: NewCustomCategory) => Promise<void>
}

function CategoryForm({ kind, categories, isPending, onCreate }: CategoryFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CustomCategoryFormData>({
    resolver: zodResolver(customCategorySchema),
    defaultValues: { label: '' },
  })

  const onSubmit = async (data: CustomCategoryFormData) => {
    const label = data.label.trim()
    const value = slugifyCategory(label)

    if (!value) {
      setError('label', { message: 'El nombre debe contener letras o números' })
      return
    }

    if (isDuplicateCategory(kind, label, categories)) {
      setError('label', { message: 'Ya existe una categoría con ese nombre' })
      return
    }

    const categoryCount = categories.filter((category) => category.kind === kind).length
    const color = kind === 'expense' ? pickCategoryColor(categoryCount) : undefined

    try {
      await onCreate({
        kind,
        value,
        label,
        color: color?.color,
        border: color?.border,
      })
      reset({ label: '' })
      sileo.success({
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
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-2"
      noValidate
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="flex-1">
          <label htmlFor={`category-${kind}`} className="sr-only">
            Nombre de la nueva categoría de {kind === 'expense' ? 'gasto' : 'ingreso'}
          </label>
          <input
            id={`category-${kind}`}
            type="text"
            placeholder={kind === 'expense' ? 'Ej. Mascotas, Viajes...' : 'Ej. Bonos, Alquileres...'}
            aria-invalid={Boolean(errors.label)}
            aria-describedby={errors.label ? `category-${kind}-error` : undefined}
            className={settingsInputClassName}
            {...register('label')}
          />
        </div>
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
