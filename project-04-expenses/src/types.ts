export type ExpenseCategory =
  | 'food'
  | 'transport'
  | 'housing'
  | 'utilities'
  | 'entertainment'
  | 'health'
  | 'other'

export type SortBy = 'date' | 'amount' | 'category'
export type SortDir = 'asc' | 'desc'

export interface Expense {
  id: string
  description: string
  /** Stored in cents to avoid floating-point money bugs. */
  amount: number
  category: ExpenseCategory
  /** ISO date, e.g. 2026-08-13 */
  date: string
  createdAt: number
}

export type ExpenseInput = Omit<Expense, 'id' | 'createdAt'>
