import type { User } from '@supabase/supabase-js'
import { supabase } from '../../../shared/lib/supabase'
import type {
  CustomCategory,
  NewCustomCategory,
  ProfileFormData,
  UpdateCustomCategoryInput,
  UserPreferences,
} from '../types/settingsTypes'
import { normalizeEmoji } from '../utils/categorySlug'
import { getCategoryMutationError } from '../utils/settingsErrors'

export class CurrentPasswordError extends Error {
  constructor() {
    super('Contraseña actual incorrecta')
    this.name = 'CurrentPasswordError'
  }
}

const isFunctionsHttpError = (error: unknown): error is { context: Response } =>
  typeof error === 'object' &&
  error !== null &&
  'context' in error &&
  (error as { context?: unknown }).context instanceof Response

export const updateProfile = async ({ first_name, last_name }: ProfileFormData): Promise<User> => {
  const { data, error } = await supabase.auth.updateUser({
    data: { first_name, last_name },
  })

  if (error) throw new Error('No se pudo actualizar el perfil.')
  if (!data.user) throw new Error('No se pudo actualizar el perfil.')

  return data.user
}

export const updatePreferences = async (preferences: Partial<UserPreferences>): Promise<User> => {
  const { data: userData, error: userError } = await supabase.auth.getUser()

  if (userError || !userData.user) {
    throw new Error('No se pudo leer tu perfil.')
  }

  const currentPreferences = (userData.user.user_metadata?.preferences ??
    {}) as Partial<UserPreferences>

  const { data, error } = await supabase.auth.updateUser({
    data: {
      preferences: {
        ...currentPreferences,
        ...preferences,
      },
    },
  })

  if (error) throw new Error('No se pudieron guardar tus preferencias.')
  if (!data.user) throw new Error('No se pudieron guardar tus preferencias.')

  return data.user
}

export const listCustomCategories = async (userId: string): Promise<CustomCategory[]> => {
  const { data, error } = await supabase
    .from('user_categories')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })

  if (error) throw new Error('No se pudieron cargar tus categorías.')

  return (data ?? []) as CustomCategory[]
}

export const createCustomCategory = async (input: NewCustomCategory): Promise<CustomCategory> => {
  const emoji = input.kind === 'expense' && input.emoji ? normalizeEmoji(input.emoji) : null
  const payload = { ...input, emoji }

  const { data, error } = await supabase.from('user_categories').insert(payload).select().single()

  if (error) {
    throw getCategoryMutationError(error, 'No se pudo crear la categoría.')
  }

  return data as CustomCategory
}

export const updateCustomCategory = async ({
  id,
  label,
  emoji,
}: UpdateCustomCategoryInput): Promise<CustomCategory> => {
  const { data, error } = await supabase
    .from('user_categories')
    .update({
      label,
      emoji: emoji ? normalizeEmoji(emoji) : null,
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw getCategoryMutationError(error, 'No se pudo actualizar la categoría.')
  }

  return data as CustomCategory
}

export const archiveCustomCategory = async (id: string): Promise<CustomCategory> => {
  const { data, error } = await supabase
    .from('user_categories')
    .update({ archived_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw getCategoryMutationError(error, 'No se pudo archivar la categoría.')
  }

  return data as CustomCategory
}

export interface ChangePasswordResult {
  otherSessionsClosed: boolean
}

export const changePassword = async ({
  currentPassword,
  newPassword,
}: {
  currentPassword: string
  newPassword: string
}): Promise<ChangePasswordResult> => {
  const { data: userData, error: userError } = await supabase.auth.getUser()

  if (userError || !userData.user?.email) {
    throw new Error('No se pudo verificar tu sesión.')
  }

  const { error: reauthError } = await supabase.auth.signInWithPassword({
    email: userData.user.email,
    password: currentPassword,
  })

  if (reauthError) {
    const isWrongPassword =
      reauthError.status === 400 || /invalid login credentials/i.test(reauthError.message)

    if (isWrongPassword) throw new CurrentPasswordError()

    throw new Error('No se pudo verificar tu contraseña. Inténtalo de nuevo.')
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: newPassword,
  })

  if (updateError) throw new Error('No se pudo actualizar la contraseña.')

  const { error: signOutError } = await supabase.auth.signOut({ scope: 'others' })

  return { otherSessionsClosed: !signOutError }
}

export interface DeleteAccountResult {
  storageCleanup: boolean
}

export const deleteAccount = async (confirmation: string): Promise<DeleteAccountResult> => {
  const { data, error } = await supabase.functions.invoke<{
    ok: boolean
    storageCleanup?: boolean
  }>('delete-account', {
    body: { confirmation },
  })

  if (!error) {
    return { storageCleanup: data?.storageCleanup !== false }
  }

  if (isFunctionsHttpError(error)) {
    if (error.context.status === 404) {
      throw new Error('La eliminación de cuenta aún no está disponible. Inténtalo más tarde.')
    }
    if (error.context.status === 400) {
      throw new Error('La frase de confirmación no es válida.')
    }
    if (error.context.status === 401) {
      throw new Error('Tu sesión expiró. Inicia sesión de nuevo.')
    }
  }

  throw new Error('No se pudo eliminar la cuenta. Inténtalo de nuevo.')
}
