import { supabase } from "../../../shared/lib/supabase";
import type { MovementOutput, MovementsData } from "../schemas/movementsSchema";

export interface updateMovementInSupabasePropsTypes {
  id: string | undefined
  data: MovementOutput
  oldReceiptPath?: string | null
}

export interface deleteMovementFromSupabasePropsTypes {
  id: string | undefined
  receiptPath?: string | null
}

export const submitMovementToSupabase = async (data: MovementsData) => {
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error(`No se puede verificar tu sesión. Por favor vuelve a iniciar sesión.`)
  }

  let receiptPath = null

  if (data.receiptUpload && data.receiptUpload.length > 0) {
    const file = data.receiptUpload[0]
    const fileExt = file.name.split('.').pop()
    const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('receipts')
      .upload(fileName, file)

    if (uploadError) {
      throw new Error(`Error al subir la imagen: ${uploadError.message}`)
    }

    receiptPath = uploadData.path
  }

  const { error: dbError } = await supabase
    .from('movements')
    .insert({
      user_id: user.id,
      movement_type: data.movementType,
      amount: data.amount,
      category: data.category,
      movement_date: data.movementDate,
      payment_method: data.paymentMethod,
      description: data.description,
      receipt_path: receiptPath
    })

  if (dbError) {
    if (receiptPath) {
      await supabase.storage.from('receipts').remove([receiptPath])
    }
    throw new Error(`Error al guardar el movimiento en la base de datos: ${dbError.message}`)
  }

  return true
}

export const updateMovementInSupabase = async ({
  id,
  data,
  oldReceiptPath
}: updateMovementInSupabasePropsTypes) => {
  // Verify user session for security
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error(`No se puede verificar tu sesión. Por favor vuelve a iniciar sesión.`)
  }

  let newReceiptPath = oldReceiptPath ?? null;
  let uploadedReceiptPath: string | null = null;

  // Receipt upload handling (Supabase Storage: 'receipts')
  if (data.receiptUpload && data.receiptUpload.length > 0) {
    const file = data.receiptUpload[0];
    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

    // Upload the new receipt to Supabase Storage bucket 'receipts'
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('receipts')
      .upload(fileName, file);

    if (uploadError) {
      throw new Error(`Error al subir la nueva imagen: ${uploadError.message}`);
    }

    uploadedReceiptPath = uploadData.path;
    newReceiptPath = uploadData.path;
  }

  // Update the movement in movements table in Supabase DB
  const { error: dbError } = await supabase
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
    .eq('id', id);

  if (dbError) {
    // La DB no cambió: conservamos el recibo anterior y limpiamos solo el nuevo.
    if (uploadedReceiptPath) {
      const { error: cleanupError } = await supabase.storage
        .from('receipts')
        .remove([uploadedReceiptPath]);

      if (cleanupError) {
        console.error('No se pudo limpiar el recibo subido tras el error de la DB:', cleanupError.message);
      }
    }
    throw new Error(`Error al actualizar el movimiento en la base de datos: ${dbError.message}`);
  }

  // La DB ya apunta al recibo nuevo: el anterior se puede borrar sin riesgo.
  if (uploadedReceiptPath && oldReceiptPath && oldReceiptPath !== uploadedReceiptPath) {
    const { error: removeError } = await supabase.storage
      .from('receipts')
      .remove([oldReceiptPath]);

    if (removeError) {
      console.warn('No se pudo eliminar el recibo anterior:', removeError.message);
    }
  }

  return true;
}

export const deleteMovementFromSupabase = async ({ id, receiptPath }: deleteMovementFromSupabasePropsTypes) => {
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('No se puede verificar tu sesión. Por favor vuelve a iniciar sesión.')
  }

  const { error: dbError } = await supabase
    .from('movements')
    .delete()
    .eq('id', id)

  if (dbError) {
    // La fila sigue existiendo: no tocamos el recibo para no dejarlo roto.
    throw new Error(`Error al eliminar el movimiento: ${dbError.message}`)
  }

  // La fila ya no existe: limpiar el recibo es best-effort.
  if (receiptPath) {
    const { error: storageError } = await supabase.storage
      .from('receipts')
      .remove([receiptPath])

    if (storageError) {
      console.warn('No se pudo eliminar el archivo del storage:', storageError.message)
    }
  }

  return true
}