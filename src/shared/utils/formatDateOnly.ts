import { MONTH_NAMES } from '../constants/constants'

export const formatDateOnly = (date: string) => {
  const [year, month, day] = date.slice(0, 10).split('-').map(Number)

  if (!year || !month || !day || month < 1 || month > 12) {
    return date
  }

  return `${String(day).padStart(2, '0')}-${MONTH_NAMES[month - 1].slice(0, 3)}-${year}`
}
