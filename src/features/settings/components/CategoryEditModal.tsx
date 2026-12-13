import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, PencilLine, X } from 'lucide-react'
import { useEffect, useMemo, useRef, type MouseEvent, type SyntheticEvent } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { cn } from '../../../shared/utils/cn'
import { createCustomCategorySchema, type CustomCategoryFormData } from '../schemas/settingsSchemas'
import type { CustomCategory, UpdateCustomCategoryInput } from '../types/settingsTypes'
import { findDuplicateCategory, isEmojiUsed, normalizeEmoji } from '../utils/categorySlug'
import { getErrorMessage } from '../utils/settingsErrors'
import {
  settingsErrorClassName,
  settingsInputClassName,
  settingsLabelClassName,
  settingsPrimaryButtonClassName,
  settingsSecondaryButtonClassName,
} from '../utils/settingsStyles'
import EmojiPickerField from './EmojiPickerField'

interface CategoryEditModalProps {
  category: CustomCategory
  categories: CustomCategory[]
  isPending: boolean
  onClose: () => void
  onSave: (input: UpdateCustomCategoryInput) => Promise<void>
}

function CategoryEditModal({
  category,
  categories,
  isPending,
  onClose,
  onSave,
}: CategoryEditModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const schema = useMemo(() => createCustomCategorySchema(category.kind), [category.kind])

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<CustomCategoryFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      label: category.label,
      emoji: category.emoji ?? '',
    },
  })

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    dialog.showModal()

    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault()
    dialogRef.current?.close()
  }

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) dialogRef.current?.close()
  }

  const onSubmit = async (data: CustomCategoryFormData) => {
    const label = data.label.trim()
    const emoji = category.kind === 'expense' ? normalizeEmoji(data.emoji) : null
    const duplicate = findDuplicateCategory(category.kind, label, categories, category.id)

    if (duplicate.type === 'builtin') {
      setError('label', { message: 'Ya existe una categoría integrada con ese nombre' })
      return
    }

    if (duplicate.type === 'custom') {
      setError('label', {
        message: duplicate.archived
          ? 'Ese nombre pertenece a otra categoría archivada y no se puede reutilizar'
          : 'Ya existe otra categoría con ese nombre',
      })
      return
    }

    if (emoji && isEmojiUsed(category.kind, emoji, categories, category.id)) {
      setError('emoji', { message: 'Ese emoji ya está en uso por otra categoría' })
      return
    }

    try {
      await onSave({ id: category.id, label, emoji })
    } catch (error) {
      setError('root', {
        message: getErrorMessage(error, 'No se pudo actualizar la categoría.'),
      })
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      aria-labelledby="edit-category-title"
      className={cn(
        'm-auto w-[95%] max-w-md rounded-xl border p-0',
        'border-secondary-light/30 bg-white text-secondary-light',
        'backdrop:bg-black/60',
        'dark:border-neutral-light/20 dark:bg-tertiary-dark dark:text-neutral-dark',
      )}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 p-5" noValidate>
        <header className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-primary/10 p-2 text-primary">
              <PencilLine size={22} aria-hidden="true" />
            </span>
            <div>
              <h2 id="edit-category-title" className="text-xl font-semibold">
                Editar categoría
              </h2>
              <p className="text-xs opacity-60">El identificador interno no cambia.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Cerrar"
            disabled={isPending}
            className="rounded-md p-1 opacity-60 hover:opacity-100"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="flex flex-col gap-1">
          <label htmlFor="edit-category-label" className={settingsLabelClassName}>
            Nombre
          </label>
          <input
            id="edit-category-label"
            type="text"
            aria-invalid={Boolean(errors.label)}
            aria-describedby={errors.label ? 'edit-category-label-error' : undefined}
            className={settingsInputClassName}
            {...register('label')}
          />
          {errors.label && (
            <p id="edit-category-label-error" role="alert" className={settingsErrorClassName}>
              {errors.label.message}
            </p>
          )}
        </div>

        {category.kind === 'expense' && (
          <Controller
            control={control}
            name="emoji"
            render={({ field }) => (
              <EmojiPickerField
                id="edit-category-emoji"
                kind={category.kind}
                value={field.value ?? ''}
                customCategories={categories}
                excludeId={category.id}
                error={errors.emoji?.message}
                onChange={field.onChange}
              />
            )}
          />
        )}

        {errors.root?.message && (
          <p role="alert" className={settingsErrorClassName}>
            {errors.root.message}
          </p>
        )}

        <footer className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            disabled={isPending}
            className={settingsSecondaryButtonClassName}
          >
            Cancelar
          </button>
          <button type="submit" disabled={isPending} className={settingsPrimaryButtonClassName}>
            {isPending ? (
              <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
            ) : null}
            Guardar cambios
          </button>
        </footer>
      </form>
    </dialog>
  )
}

export default CategoryEditModal
