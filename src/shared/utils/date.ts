const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/

const isValidDate = (date: Date) => !Number.isNaN(date.getTime())

export const parseLocalDate = (value: string | null | undefined): Date | null => {
  if (!value) return null

  const dateOnlyMatch = DATE_ONLY_PATTERN.exec(value)

  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch
    const date = new Date(Number(year), Number(month) - 1, Number(day))
    return isValidDate(date) ? date : null
  }

  const date = new Date(value)
  return isValidDate(date) ? date : null
}

export const parseTimestamp = (value: string | null | undefined): Date | null => {
  if (!value) return null
  const date = new Date(value)
  return isValidDate(date) ? date : null
}

export const formatDate = (value: string | null | undefined) => {
  const date = parseLocalDate(value)
  if (!date) return '—'

  return new Intl.DateTimeFormat('es-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export const formatMonthYear = (value: Date = new Date()) =>
  new Intl.DateTimeFormat('es-US', {
    month: 'long',
    year: 'numeric',
  }).format(value)

export const formatTimestamp = (value: string | null | undefined) => {
  const date = parseTimestamp(value)
  if (!date) return '—'

  return new Intl.DateTimeFormat('es-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}
