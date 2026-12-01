import { supabase } from '../lib/supabase'
import type { CustomCategory, NewCustomCategory } from '../types/categories'

export const listCustomCategories = async (userId: string): Promise<CustomCategory[]> => {
  const { data, error } = await supabase
    .from('user_categories')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })

  if (error) throw new Error('No se pudieron cargar tus categorías.')

  return (data ?? []) as CustomCategory[]
}

export const createCustomCategory = async (
  input: NewCustomCategory,
): Promise<CustomCategory> => {
  const { data, error } = await supabase
    .from('user_categories')
    .insert(input)
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      throw new Error('Ya existe una categoría con ese nombre.')
    }
    throw new Error('No se pudo crear la categoría.')
  }

  return data as CustomCategory
}
