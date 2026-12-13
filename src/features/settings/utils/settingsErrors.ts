export const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message
  return fallback
}

interface PostgrestLikeError {
  code?: string
  message?: string
}

export const getCategoryMutationError = (
  error: PostgrestLikeError | null | undefined,
  fallback: string,
) => {
  const message = error?.message ?? ''

  if (error?.code === '23505') {
    if (/emoji/i.test(message)) {
      return new Error('Ese emoji ya está en uso por otra categoría.')
    }
    return new Error('Ya existe una categoría con ese nombre.')
  }

  if (error?.code === '23514' && /emoji/i.test(message)) {
    return new Error('Las categorías de gasto necesitan un emoji.')
  }

  return new Error(fallback)
}
