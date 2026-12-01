import { zodResolver } from '@hookform/resolvers/zod'
import { Plus } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { sileo } from 'sileo'
import { Button, Field, Input } from '../../../shared/components/ui'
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
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <Field
          id={`category-${kind}`}
          label={kind === 'expense' ? 'Nueva categoría de gasto' : 'Nueva categoría de ingreso'}
          error={errors.label?.message}
          className="flex-1"
        >
          {({ id, ...control }) => (
            <Input
              id={id}
              type="text"
              placeholder={
                kind === 'expense'
                  ? 'Ej. Mascotas, Viajes...'
                  : 'Ej. Bonos, Alquileres...'
              }
              {...register('label')}
              {...control}
            />
          )}
        </Field>
        <Button
          type="submit"
          isLoading={isPending}
          leftIcon={<Plus size={18} aria-hidden="true" />}
          className="w-full sm:mt-6 sm:w-auto"
        >
          Añadir
        </Button>
      </div>

      {errors.root?.message && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {errors.root.message}
        </p>
      )}
    </form>
  )
}

export default CategoryForm
