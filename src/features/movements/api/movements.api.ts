import { supabase } from '../../../shared/lib/supabase'
import type { MovementOutput, MovementsData } from '../schemas/movementsSchema'
import type { FinancialDataListTypes, MovementsPage } from '../types/movementsTypes'

const RECEIPT_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

const getReceiptExtension = (file: File) => {
  const extension = RECEIPT_EXTENSIONS[file.type]

  if (!extension) {
    throw new Error('El comprobante debe ser una imagen JPG, PNG o WEBP.')
  }

  return extension
}

export interface updateMovementInSupabasePropsTypes {
  id: string | undefined
  data: MovementOutput
  oldReceiptPath?: string | null
}

export interface deleteMovementFromSupabasePropsTypes {
  id: string | undefined
  receiptPath?: string | null
}

export interface fetchMovementsPagePropsTypes {
  userId: string
  page: number
  pageSize: number
}

export const fetchMovementsPage = async ({
  userId,
  page,
  pageSize,
}: fetchMovementsPagePropsTypes): Promise<MovementsPage> => {
  const from = page * pageSize
  const to = from + pageSize - 1

  const { data, error, count } = await supabase
    .from('movements')
    .select('*', { count: 'exact' })
    .eq('user_id', userId)
    .order('movement_date', { ascending: false })
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(from, to)

  if (error) {
    throw new Error(error.message)
  }

  const items = (data as FinancialDataListTypes[] | null) ?? []
  const totalCount = count ?? 0
  const nextPage = from + items.length < totalCount ? page + 1 : null

  return { items, totalCount, nextPage }
}

export const submitMovementToSupabase = async (data: MovementsData) => {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error(`No se puede verificar tu sesión. Por favor vuelve a iniciar sesión.`)
  }

  let receiptPath = null

  if (data.receiptUpload && data.receiptUpload.length > 0) {
    const file = data.receiptUpload[0]
    const fileExt = getReceiptExtension(file)
    const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('receipts')
      .upload(fileName, file)

    if (uploadError) {
      throw new Error('No se pudo subir el comprobante. Inténtalo de nuevo.')
    }

    receiptPath = uploadData.path
  }

  const { error: dbError } = await supabase.from('movements').insert({
    user_id: user.id,
    movement_type: data.movementType,
    amount: data.amount,
    category: data.category,
    movement_date: data.movementDate,
    payment_method: data.paymentMethod,
    description: data.description,
    receipt_path: receiptPath,
  })

  if (dbError) {
    if (receiptPath) {
      await supabase.storage.from('receipts').remove([receiptPath])
    }
    throw new Error('No se pudo guardar el movimiento. Inténtalo de nuevo.')
  }

  return true
}

export const updateMovementInSupabase = async ({
  id,
  data,
  oldReceiptPath,
}: updateMovementInSupabasePropsTypes) => {
  // Verify user session for security
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error(`No se puede verificar tu sesión. Por favor vuelve a iniciar sesión.`)
  }

  if (!id) {
    throw new Error('No se pudo identificar el movimiento.')
  }

  let newReceiptPath = oldReceiptPath
  let uploadedReceiptPath: string | undefined

  // Receipt upload handling (Supabase Storage: 'receipts')
  if (data.receiptUpload && data.receiptUpload.length > 0) {
    const file = data.receiptUpload[0]
    const fileExt = getReceiptExtension(file)
    const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

    // Upload the new receipt to Supabase Storage bucket 'receipts'
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('receipts')
      .upload(fileName, file)

    if (uploadError) {
      throw new Error('No se pudo subir el nuevo comprobante. Inténtalo de nuevo.')
    }

    uploadedReceiptPath = uploadData.path
    newReceiptPath = uploadData.path
  }

  // Update the movement in movements table in Supabase DB
  const { data: updatedMovement, error: dbError } = await supabase
    .from('movements')
    .update({
      amount: data.amount,
      category: data.category,
      movement_type: data.movementType,
      movement_date: data.movementDate,
      payment_method: data.paymentMethod,
      description: data.description,
      receipt_path: newReceiptPath,
    })
    .eq('id', id)
    .eq('user_id', user.id)
    .select('id')
    .maybeSingle()

  if (dbError || !updatedMovement) {
    // La DB no cambió: conservamos el recibo anterior y limpiamos solo el nuevo.
    if (uploadedReceiptPath) {
      const { error: cleanupError } = await supabase.storage
        .from('receipts')
        .remove([uploadedReceiptPath])

      if (cleanupError) {
        console.error(
          'No se pudo limpiar el recibo subido tras el error de la DB:',
          cleanupError.message,
        )
      }
    }
    throw new Error('No se pudo actualizar el movimiento. Inténtalo de nuevo.')
  }

  // La DB ya apunta al recibo nuevo: el anterior se puede borrar sin riesgo.
  if (uploadedReceiptPath && oldReceiptPath && oldReceiptPath !== uploadedReceiptPath) {
    const { error: removeError } = await supabase.storage.from('receipts').remove([oldReceiptPath])

    if (removeError) {
      console.warn('No se pudo eliminar el recibo anterior:', removeError.message)
    }
  }

  return true
}

export const deleteMovementFromSupabase = async ({
  id,
  receiptPath,
}: deleteMovementFromSupabasePropsTypes) => {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error(`No se puede verificar tu sesión. Por favor vuelve a iniciar sesión.`)
  }

  if (!id) {
    throw new Error('No se pudo identificar el movimiento.')
  }

  const { data: deletedMovement, error: dbError } = await supabase
    .from('movements')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)
    .select('id')
    .maybeSingle()

  if (dbError || !deletedMovement) {
    // La fila sigue existiendo: no tocamos el recibo para no dejarlo roto.
    throw new Error('No se pudo eliminar el movimiento. Inténtalo de nuevo.')
  }

  // La fila ya no existe: limpiar el recibo es best-effort.
  if (receiptPath) {
    const { error: storageError } = await supabase.storage.from('receipts').remove([receiptPath])

    if (storageError) {
      console.warn('No se pudo eliminar el archivo del storage:', storageError.message)
    }
  }

  return true
}
