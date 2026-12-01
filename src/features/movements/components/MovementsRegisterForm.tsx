import { zodResolver } from "@hookform/resolvers/zod"
import { CloudUpload, X } from "lucide-react"
import { useEffect, useMemo, useState, type MouseEvent } from "react"
import { useForm, useWatch } from "react-hook-form"
import { MONEY_METHOD_CATEGORIES } from "../../../shared/constants/constants"
import {
  Button,
  Field,
  IconButton,
  Input,
  Select,
  Textarea,
} from "../../../shared/components/ui"
import type { CustomCategory } from "../../../shared/types/categories"
import { getAvailableCategories } from "../../../shared/utils/categories"
import { useCreateMovement } from "../hooks/useCreateMovement"
import {
  MovementsSchema,
  type MovementInput,
  type MovementOutput,
} from "../schemas/movementsSchema"

interface MovementsRegisterFormProps {
  isIncome: boolean
  customCategories?: CustomCategory[]
}

function MovementsRegisterForm({
  isIncome,
  customCategories = [],
}: MovementsRegisterFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm<MovementInput, unknown, MovementOutput>({
    resolver: zodResolver(MovementsSchema),
    defaultValues: {
      amount: undefined,
      movementType: isIncome ? "income" : "expense",
      category: "",
      paymentMethod: "",
      description: "",
      movementDate: "",
    },
  })

  const { ref: rhfFileRef, ...fileRegisterRest } = register("receiptUpload")

  const receiptFileList = useWatch({
    control,
    name: "receiptUpload",
  })

  const selectedFile =
    receiptFileList && receiptFileList.length > 0 ? receiptFileList[0] : null

  const previewUrl = useMemo(() => {
    if (!selectedFile || !selectedFile.type.startsWith("image/")) return null
    return URL.createObjectURL(selectedFile)
  }, [selectedFile])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  useEffect(() => {
    setValue("movementType", isIncome ? "income" : "expense")
    setValue("category", "")
  }, [isIncome, setValue])

  const { mutate, isPending, error: mutationError } = useCreateMovement()
  const [fileInputKey, setFileInputKey] = useState(0)

  const availableCategories = getAvailableCategories(
    isIncome ? "income" : "expense",
    customCategories,
  )

  const onSubmit = (data: MovementOutput) => {
    mutate(data, {
      onSuccess: () => {
        reset({
          movementType: isIncome ? "income" : "expense",
          amount: undefined,
          movementDate: undefined,
          category: "",
          paymentMethod: undefined,
          description: "",
          receiptUpload: undefined,
        })
        setFileInputKey((key) => key + 1)
      },
    })
  }

  const handleRemoveFile = (event: MouseEvent) => {
    event.preventDefault()
    setValue("receiptUpload", undefined)
    setFileInputKey((key) => key + 1)
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid grid-cols-1 gap-4 md:grid-cols-2"
    >
      <Field id="amount" label="Monto" error={errors.amount?.message} required>
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type="number"
            step="0.01"
            min="0"
            placeholder="100.00"
            inputMode="decimal"
            invalid={Boolean(errors.amount)}
            {...register("amount")}
          />
        )}
      </Field>

      <Field
        id="movementDate"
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
        id="category"
        label="Categoría"
        error={errors.category?.message}
        required
      >
        {(fieldProps) => (
          <Select {...fieldProps} invalid={Boolean(errors.category)} {...register("category")}>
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
        id="paymentMethod"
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
        id="description"
        label="Descripción"
        error={errors.description?.message}
        className="md:col-span-2"
      >
        {(fieldProps) => (
          <Textarea
            {...fieldProps}
            placeholder="Añade una nota breve (opcional)"
            invalid={Boolean(errors.description)}
            {...register("description")}
          />
        )}
      </Field>

      <div className="flex flex-col gap-1.5 md:col-span-2">
        <span className="text-sm font-medium text-secondary-light dark:text-neutral-dark">
          Comprobante (opcional)
        </span>
        <input
          key={fileInputKey}
          type="file"
          id="receiptUpload"
          aria-invalid={Boolean(errors.receiptUpload)}
          aria-describedby={errors.receiptUpload ? "receiptUpload-error" : undefined}
          className="sr-only"
          accept="image/jpeg,image/png,image/webp"
          {...fileRegisterRest}
          ref={rhfFileRef}
        />

        {selectedFile ? (
          <div className="relative flex min-h-28 flex-col items-center justify-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/5 p-3">
            <IconButton
              label="Quitar comprobante"
              icon={<X size={16} aria-hidden="true" />}
              onClick={handleRemoveFile}
              disabled={isPending}
              className="absolute top-2 right-2"
            />
            {previewUrl && (
              <div className="flex w-full flex-col items-center gap-2">
                <div className="h-20 w-4/5 overflow-hidden rounded-md border border-emerald-500/30">
                  <img
                    src={previewUrl}
                    alt="Previsualización del comprobante"
                    className="size-full object-cover"
                  />
                </div>
                <span className="max-w-60 truncate text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {selectedFile.name}
                </span>
              </div>
            )}
          </div>
        ) : (
          <label
            htmlFor="receiptUpload"
            className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-neutral-light/70 bg-blue-50/50 px-4 py-6 text-center transition-colors hover:border-primary dark:border-white/15 dark:bg-white/[0.03]"
          >
            <CloudUpload size={20} aria-hidden="true" className="text-gray-text" />
            <span className="text-sm font-medium text-secondary-light dark:text-neutral-dark">
              Subir comprobante
            </span>
            <span className="text-xs text-gray-text dark:text-neutral-light/80">
              PNG, JPG o WEBP. Máximo 5 MB.
            </span>
          </label>
        )}

        {errors.receiptUpload && (
          <p id="receiptUpload-error" role="alert" className="text-sm text-red-600 dark:text-red-400">
            {errors.receiptUpload.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        isLoading={isPending}
        className="w-full md:col-span-2"
      >
        Guardar movimiento
      </Button>

      {mutationError && (
        <p role="alert" className="text-sm text-red-600 md:col-span-2 dark:text-red-400">
          {mutationError.message}
        </p>
      )}
    </form>
  )
}

export default MovementsRegisterForm
