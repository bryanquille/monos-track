import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { sileo } from "sileo"
import {
  Button,
  Dialog,
  Field,
  Input,
  Select,
  Textarea,
} from "../../../shared/components/ui"
import { MONEY_METHOD_CATEGORIES } from "../../../shared/constants/constants"
import type { CustomCategory } from "../../../shared/types/categories"
import { getAvailableCategories } from "../../../shared/utils/categories"
import { useUpdateMovement } from "../hooks/useUpdateMovement"
import type { FinancialDataListTypes } from "../pages/MovementsRegisterPage"
import {
  MovementsSchema,
  type MovementInput,
  type MovementOutput,
} from "../schemas/movementsSchema"

interface MovementEditModalPropsTypes {
  isOpen: boolean
  onClose: () => void
  movement: FinancialDataListTypes | null
  customCategories?: CustomCategory[]
}

function MovementEditModal({
  isOpen,
  onClose,
  movement,
  customCategories = [],
}: MovementEditModalPropsTypes) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isDirty },
  } = useForm<MovementInput, unknown, MovementOutput>({
    resolver: zodResolver(MovementsSchema),
    defaultValues: {
      amount: movement?.amount,
      category: movement?.category,
      movementType: movement?.movement_type,
      movementDate: movement?.movement_date,
      paymentMethod: movement?.payment_method,
      description: movement?.description || "",
      receiptUpload: undefined,
    },
  })

  const movementType = useWatch({ control, name: "movementType" })
  const availableCategories = getAvailableCategories(
    movementType === "income" ? "income" : "expense",
    customCategories,
  )

  const { mutate: updateMovement, isPending } = useUpdateMovement()

  if (!movement) return null

  const onSubmit = (data: MovementOutput) => {
    const hasNewFile = Boolean(data.receiptUpload && data.receiptUpload.length > 0)

    if (!isDirty && !hasNewFile) {
      sileo.warning({
        title: "No se detectaron cambios.",
        description: "Modifica algún campo o adjunta un comprobante nuevo.",
      })
      return
    }

    updateMovement(
      {
        id: movement.id,
        data,
        oldReceiptPath: movement.receipt_path,
      },
      {
        onSuccess: () => onClose(),
      },
    )
  }

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title="Editar movimiento"
      description="Actualiza los datos del registro."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isPending}>
            Cancelar
          </Button>
          <Button type="submit" form="movement-edit-form" isLoading={isPending}>
            Guardar cambios
          </Button>
        </>
      }
    >
      <form
        id="movement-edit-form"
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <Field id="edit-amount" label="Monto" error={errors.amount?.message} required>
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              invalid={Boolean(errors.amount)}
              {...register("amount")}
            />
          )}
        </Field>

        <Field
          id="edit-movementType"
          label="Tipo de movimiento"
          error={errors.movementType?.message}
          required
        >
          {(fieldProps) => (
            <Select
              {...fieldProps}
              invalid={Boolean(errors.movementType)}
              {...register("movementType", {
                onChange: () => setValue("category", ""),
              })}
            >
              <option value="income">Ingreso</option>
              <option value="expense">Gasto</option>
            </Select>
          )}
        </Field>

        <Field
          id="edit-category"
          label="Categoría"
          error={errors.category?.message}
          required
        >
          {(fieldProps) => (
            <Select
              {...fieldProps}
              invalid={Boolean(errors.category)}
              {...register("category")}
            >
              <option value="">Escoge una categoría</option>
              {availableCategories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </Select>
          )}
        </Field>

        <Field
          id="edit-movementDate"
          label="Fecha"
          error={errors.movementDate?.message}
          required
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="date"
              invalid={Boolean(errors.movementDate)}
              className="dark:[color-scheme:dark]"
              {...register("movementDate")}
            />
          )}
        </Field>

        <Field
          id="edit-paymentMethod"
          label="Método de pago"
          error={errors.paymentMethod?.message}
          required
        >
          {(fieldProps) => (
            <Select
              {...fieldProps}
              invalid={Boolean(errors.paymentMethod)}
              {...register("paymentMethod")}
            >
              <option value="">Escoge un método</option>
              {MONEY_METHOD_CATEGORIES.map((method) => (
                <option key={method.value} value={method.value}>
                  {method.label}
                </option>
              ))}
            </Select>
          )}
        </Field>

        <Field
          id="edit-description"
          label="Descripción"
          error={errors.description?.message}
          className="sm:col-span-2"
        >
          {(fieldProps) => (
            <Textarea
              {...fieldProps}
              invalid={Boolean(errors.description)}
              {...register("description")}
            />
          )}
        </Field>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label
            htmlFor="edit-receiptUpload"
            className="text-sm font-medium text-secondary-light dark:text-neutral-dark"
          >
            Comprobante
          </label>
          <p className="text-xs text-gray-text dark:text-neutral-light/80">
            {movement.receipt_path
              ? "Ya existe un comprobante. Si subes otro, se reemplazará."
              : "Puedes adjuntar un comprobante en PNG, JPG o WEBP."}
          </p>
          <input
            type="file"
            id="edit-receiptUpload"
            accept="image/png,image/jpeg,image/webp"
            aria-invalid={Boolean(errors.receiptUpload)}
            aria-describedby={errors.receiptUpload ? "edit-receiptUpload-error" : undefined}
            className="block w-full rounded-lg border border-neutral-light/70 bg-white px-3 py-2 text-sm text-gray-text file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-secondary-light hover:file:bg-blue-100 dark:border-white/15 dark:bg-primary-dark/40 dark:text-neutral-light/80 dark:file:bg-white/10 dark:file:text-neutral-dark"
            {...register("receiptUpload")}
          />
          {errors.receiptUpload && (
            <p id="edit-receiptUpload-error" role="alert" className="text-sm text-red-600 dark:text-red-400">
              {errors.receiptUpload.message}
            </p>
          )}
        </div>
      </form>
    </Dialog>
  )
}

export default MovementEditModal
