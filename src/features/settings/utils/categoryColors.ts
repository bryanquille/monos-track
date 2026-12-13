// Paleta reservada para categorías custom. No repite los colores exactos de
// las categorías built-in para que el dashboard no mezcle visualmente ambas.
const CATEGORY_COLORS = [
  { color: '#8B5CF6', border: '#6D28D9' },
  { color: '#F43F5E', border: '#BE123C' },
  { color: '#06B6D4', border: '#0E7490' },
  { color: '#84CC16', border: '#4D7C0F' },
  { color: '#F59E0B', border: '#B45309' },
  { color: '#6366F1', border: '#4338CA' },
  { color: '#A855F7', border: '#7E22CE' },
  { color: '#22C55E', border: '#15803D' },
]

export const pickCategoryColor = (index: number) => CATEGORY_COLORS[index % CATEGORY_COLORS.length]
