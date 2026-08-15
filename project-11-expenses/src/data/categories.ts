import type { CategoryId } from '../types'

export interface Category {
  id: CategoryId
  label: string
  color: string
}

export const CATEGORIES: Category[] = [
  { id: 'housing', label: 'Housing', color: '#0d9488' },
  { id: 'food', label: 'Food & drinks', color: '#f59e0b' },
  { id: 'transport', label: 'Transport', color: '#3b82f6' },
  { id: 'utilities', label: 'Utilities', color: '#8b5cf6' },
  { id: 'entertainment', label: 'Entertainment', color: '#ef4444' },
  { id: 'health', label: 'Health', color: '#10b981' },
  { id: 'shopping', label: 'Shopping', color: '#ec4899' },
  { id: 'other', label: 'Other', color: '#94a3b8' },
]

const CATEGORY_MAP = new Map(CATEGORIES.map((category) => [category.id, category]))

export function categoryById(id: CategoryId): Category {
  return CATEGORY_MAP.get(id) ?? CATEGORIES[CATEGORIES.length - 1]
}
