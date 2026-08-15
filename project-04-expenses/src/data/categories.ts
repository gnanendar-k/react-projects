import type { ExpenseCategory } from '../types'

export const CATEGORIES: { value: ExpenseCategory; label: string }[] = [
  { value: 'food', label: 'Food' },
  { value: 'transport', label: 'Transport' },
  { value: 'housing', label: 'Housing' },
  { value: 'utilities', label: 'Utilities' },
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'health', label: 'Health' },
  { value: 'other', label: 'Other' },
]

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = Object.fromEntries(
  CATEGORIES.map((category) => [category.value, category.label]),
) as Record<ExpenseCategory, string>
