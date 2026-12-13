import { useForm, useWatch } from 'react-hook-form'
import type { FinancialDataListTypes } from '../pages/MovementsRegisterPage'
import { useUpdateMovement } from '../hooks/useUpdateMovement'
import { useEffect, useId, useMemo } from 'react'
import { MONEY_METHOD_CATEGORIES } from '../../../shared/constants/constants'
import { X } from 'lucide-react'
import { cn } from '../../../shared/utils/cn'
import {
  createMovementsSchema,
  type MovementInput,
  type MovementOutput,
} from '../schemas/movementsSchema'
import { zodResolver } from '@hookform/resolvers/zod'
import { sileo } from 'sileo'
import type { CustomCategory } from '../../settings/types/settingsTypes'
import { getAvailableCategories, type CategoryOption } from '../../settings/utils/categorySlug'

interface MovementEditModalPropsTypes {
  isOpen: boolean
  onClose: () => void
  movement: FinancialDataListTypes | null
  categories: CustomCategory[]
  isCategoriesLoading: boolean
  isCategoriesError: boolean
}

const withCurrentCategory = (options: CategoryOption[], includeValue?: string) => {
  if (!includeValue || options.some((option) => option.value === includeValue)) return options
  return [...options, { value: includeValue, label: includeValue }]
}

function MovementEditModal({
  isOpen,
  onClose,
  movement,
  categories,
  isCategoriesLoading,
  isCategoriesError,
}: MovementEditModalPropsTypes) {
  const formId = useId()
  const fieldId = (field: string) => `${formId}-${field}`

  const incomeOptions = useMemo(() => {
    const includeValue = movement?.movement_type === 'income' ? movement.category : undefined
    return withCurrentCategory(
      getAvailableCategories('income', categories, { includeValue }),
      includeValue,
    )
  }, [categories, movement])

  const expenseOptions = useMemo(() => {
    const includeValue = movement?.movement_type === 'expense' ? movement.category : undefined
    return withCurrentCategory(
      getAvailableCategories('expense', categories, { includeValue }),
      includeValue,
    )
  }, [categories, movement])

  const schema = useMemo(
    () =>
      createMovementsSchema({
        incomeValues: incomeOptions.map((category) => category.value),
        expenseValues: expenseOptions.map((category) => category.value),
      }),
    [incomeOptions, expenseOptions],
  )

  const {
    register,
    handleSubmit,
    control,
    getValues,
    setValue,
    formState: { errors, isDirty },
  } = useForm<MovementInput, unknown, MovementOutput>({
    resolver: zodResolver(schema),
    defaultValues: {
      amount: movement?.amount,
      category: movement?.category,
      movementType: movement?.movement_type,
      movementDate: movement?.movement_date,
      paymentMethod: movement?.payment_method,
      description: movement?.description || '',
      receiptUpload: undefined,
    },
  })

  const { mutate: updateMovement, isPending } = useUpdateMovement()

  const movementType = useWatch({ control, name: 'movementType' })
  const categoryOptions = movementType === 'income' ? incomeOptions : expenseOptions

  useEffect(() => {
    if (isCategoriesLoading || isCategoriesError) return

    const currentCategory = getValues('category')
    const isCurrentCategoryValid = categoryOptions.some(
      (category) => category.value === currentCategory,
    )

    if (currentCategory && !isCurrentCategoryValid) {
      setValue('category', '', { shouldDirty: true })
    }
  }, [categoryOptions, getValues, setValue, isCategoriesLoading, isCategoriesError])

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  const onSubmit = (data: MovementOutput) => {
    const hasNewFile = data.receiptUpload && data.receiptUpload.length > 0

    if (!isDirty && !hasNewFile) {
      sileo.warning({
        title: 'No se detectaron cambios.',
        description: 'No se puede actualizar si no hay cambios.',
      })
      onClose()
      return
    }

    updateMovement(
      {
        id: movement?.id,
        data,
        oldReceiptPath: movement?.receipt_path,
      },
      {
        onSuccess: () => {
          onClose()
        },
      },
    )
  }

  return (
    <section
      className={cn(
        'fixed top-1/2 left-1/2 -translate-1/2 z-50',
        'w-full h-full max-w-140 p-6 bg-white overflow-y-auto',
        'dark:bg-primary-dark dark:text-neutral-dark',
        'shadow-lg shadow-tertiary-light/40 dark:shadow-secondary-dark/40',
        isOpen ? 'block' : 'hidden',
        'md:h-[unset] md:max-h-11/12 md:rounded-2xl',
      )}
    >
      <header className={cn('relative p-4')}>
        <h3 className={cn('text-center font-semibold text-xl')}>Editar Movimiento</h3>
        <button
          type="button"
          onClick={onClose}
          className={cn(
            'cursor-pointer absolute top-4 right-4 p-1',
            'rounded-full bg-tertiary-light/25',
            'dark:bg-tertiary-light/90',
            '',
          )}
        >
          <X
            size={20}
            strokeWidth={4}
            className={cn('text-tertiary-light', 'dark:text-neutral-dark/90')}
          />
        </button>
      </header>
      <main>
        <form onSubmit={handleSubmit(onSubmit)} className={cn('flex flex-col gap-6')}>
          {/* Amount */}
          <div className={cn('flex flex-col gap-1')}>
            <div className={cn('flex flex-col gap-0.5')}>
              <label htmlFor={fieldId('amount')} className={cn('font-medium')}>
                Monto
              </label>
              <input
                type="number"
                id={fieldId('amount')}
                step="0.01"
                className={cn(
                  'px-4 py-2 appearance-none',
                  'border border-secondary-light rounded-lg',
                  'dark:border-neutral-dark/80',
                )}
                aria-invalid={!!errors.amount}
                aria-describedby={errors.amount ? fieldId('amount-error') : undefined}
                {...register('amount', { required: true })}
              />
            </div>
            {errors.amount && (
              <span
                className={cn('text-sm text-red-500')}
                id={fieldId('amount-error')}
                role="alert"
              >
                {errors.amount.message}
              </span>
            )}
          </div>

          {/* Movement Type */}
          <div className={cn('flex flex-col gap-1')}>
            <div className={cn('flex flex-col gap-0.5')}>
              <label htmlFor={fieldId('movementType')} className={cn('font-medium')}>
                Tipo de movimiento
              </label>
              <select
                id={fieldId('movementType')}
                className={cn(
                  'px-4 py-2 appearance-none',
                  'border border-secondary-light rounded-lg',
                  'dark:border-neutral-dark/80',
                )}
                aria-invalid={!!errors.movementType}
                aria-describedby={errors.movementType ? fieldId('movementType-error') : undefined}
                {...register('movementType')}
              >
                <option value="income" className={cn('dark:text-primary-dark')}>
                  Ingreso
                </option>
                <option value="expense" className={cn('dark:text-primary-dark')}>
                  Gasto
                </option>
              </select>
            </div>
            {errors.movementType && (
              <span
                className={cn('text-sm text-red-500')}
                id={fieldId('movementType-error')}
                role="alert"
              >
                {errors.movementType.message}
              </span>
            )}
          </div>

          {/* Category */}
          <div className={cn('flex flex-col gap-1')}>
            <div className={cn('flex flex-col gap-0.5')}>
              <label htmlFor={fieldId('category')} className={cn('font-medium')}>
                Categoría
              </label>
              <select
                id={fieldId('category')}
                className={cn(
                  'px-4 py-2 appearance-none',
                  'border border-secondary-light rounded-lg',
                  'dark:border-neutral-dark/80',
                )}
                aria-invalid={!!errors.category}
                aria-describedby={errors.category ? fieldId('category-error') : undefined}
                {...register('category', { required: true })}
              >
                <option value="" className={cn('dark:text-primary-dark')}>
                  Escoge una categoría
                </option>
                {categoryOptions.map((category) => (
                  <option
                    key={category.value}
                    value={category.value}
                    className={cn('dark:text-primary-dark')}
                  >
                    {category.emoji ? `${category.emoji} ${category.label}` : category.label}
                  </option>
                ))}
              </select>
            </div>
            {errors.category && (
              <span
                className={cn('text-sm text-red-500')}
                id={fieldId('category-error')}
                role="alert"
              >
                {errors.category.message}
              </span>
            )}
          </div>

          {/* Movement Date */}
          <div className={cn('flex flex-col gap-1')}>
            <div className={cn('flex flex-col gap-0.5')}>
              <label htmlFor={fieldId('movementDate')} className={cn('font-medium')}>
                Fecha de movimiento
              </label>
              <input
                type="date"
                id={fieldId('movementDate')}
                className={cn(
                  'px-4 py-2 appearance-none',
                  'border border-secondary-light rounded-lg',
                  'dark:scheme-dark dark:border-neutral-dark/80',
                )}
                aria-invalid={!!errors.movementDate}
                aria-describedby={errors.movementDate ? fieldId('movementDate-error') : undefined}
                {...register('movementDate', { required: true })}
              />
            </div>
            {errors.movementDate && (
              <span
                className={cn('text-sm text-red-500')}
                id={fieldId('movementDate-error')}
                role="alert"
              >
                {errors.movementDate.message}
              </span>
            )}
          </div>

          {/* Payment Method */}
          <div className={cn('flex flex-col gap-1')}>
            <div className={cn('flex flex-col gap-0.5')}>
              <label htmlFor={fieldId('paymentMethod')} className={cn('font-medium')}>
                Método de pago
              </label>
              <select
                id={fieldId('paymentMethod')}
                className={cn(
                  'px-4 py-2 appearance-none',
                  'border border-secondary-light rounded-lg',
                  'dark:border-neutral-dark/80',
                )}
                aria-invalid={!!errors.paymentMethod}
                aria-describedby={errors.paymentMethod ? fieldId('paymentMethod-error') : undefined}
                {...register('paymentMethod', { required: true })}
              >
                {MONEY_METHOD_CATEGORIES.map((method) => (
                  <option
                    key={method.value}
                    value={method.value}
                    className={cn('dark:text-primary-dark')}
                  >
                    {method.label}
                  </option>
                ))}
              </select>
            </div>
            {errors.paymentMethod && (
              <span
                className={cn('text-sm text-red-500')}
                id={fieldId('paymentMethod-error')}
                role="alert"
              >
                {errors.paymentMethod.message}
              </span>
            )}
          </div>

          {/* Description */}
          <div className={cn('flex flex-col gap-0.5')}>
            <label htmlFor={fieldId('description')} className={cn('font-medium')}>
              Descripción
            </label>
            <textarea
              id={fieldId('description')}
              className={cn(
                'h-30 px-4 py-2 appearance-none resize-none',
                'border border-secondary-light rounded-lg',
                'dark:border-neutral-dark/80',
              )}
              {...register('description')}
            ></textarea>
          </div>

          {/* New field to change or upload a receipt */}
          <div className={cn('flex flex-col gap-1')}>
            <div className={cn('flex flex-col gap-0.5')}>
              <label htmlFor={fieldId('receiptUpload')} className={cn('font-medium')}>
                Comprobante / Recibo
              </label>
              <div className={cn('flex flex-col gap-0.5')}>
                <p className={cn('text-sm', movement?.receipt_path && 'text-tertiary-light')}>
                  {movement?.receipt_path
                    ? 'Este movimiento ya tiene un recibo. Si subes uno nuevo se reemplazará al anterior.'
                    : 'Sube un comprobante en formato .png, .jpg o .webp'}
                </p>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  id={fieldId('receiptUpload')}
                  className={cn(
                    'px-4 py-2 appearance-none',
                    'border border-secondary-light rounded-lg',
                    'dark:border-neutral-dark/80',
                  )}
                  aria-invalid={!!errors.receiptUpload}
                  aria-describedby={
                    errors.receiptUpload ? fieldId('receiptUpload-error') : undefined
                  }
                  {...register('receiptUpload')}
                />
              </div>
            </div>
            {errors.receiptUpload && (
              <span
                className={cn('text-sm text-red-500')}
                id={fieldId('receiptUpload-error')}
                role="alert"
              >
                {errors.receiptUpload.message}
              </span>
            )}
          </div>

          {/* Action buttons */}
          <div className={cn('py-2 flex justify-evenly items-center gap-2')}>
            <button
              type="button"
              onClick={onClose}
              className={cn(
                'cursor-pointer p-2',
                'font-semibold text-lg',
                'border-2 border-tertiary-light rounded-xl',
              )}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className={cn(
                'cursor-pointer p-2',
                'font-semibold text-lg text-neutral-dark',
                'border-2 border-primary rounded-xl',
                'bg-primary/70',
              )}
            >
              {isPending ? 'Actualizando' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </main>
    </section>
  )
}

export default MovementEditModal
