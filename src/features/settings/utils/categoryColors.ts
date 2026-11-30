const CATEGORY_COLORS = [
  { color: '#EF4444', border: '#B91C1C' },
  { color: '#0EA5E9', border: '#0284C7' },
  { color: '#F97316', border: '#EA580C' },
  { color: '#10B981', border: '#059669' },
  { color: '#8B5CF6', border: '#6D28D9' },
  { color: '#EC4899', border: '#BE185D' },
  { color: '#14B8A6', border: '#0D9488' },
  { color: '#EAB308', border: '#CA8A04' },
]

export const pickCategoryColor = (index: number) =>
  CATEGORY_COLORS[index % CATEGORY_COLORS.length]
