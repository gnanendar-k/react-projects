export type CategoryId =
  | 'housing'
  | 'food'
  | 'transport'
  | 'utilities'
  | 'entertainment'
  | 'health'
  | 'shopping'
  | 'other'

export interface Expense {
  id: string
  description: string
  amount: number
  category: CategoryId
  date: string
}

export type MonthKey = string

export interface ExpenseDraft {
  description: string
  amount: number
  category: CategoryId
  date: string
}
