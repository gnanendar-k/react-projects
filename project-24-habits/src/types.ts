export interface Habit {
  id: string
  name: string
  color: string
}

/** Completed date keys (YYYY-MM-DD) per habit id. */
export type History = Record<string, string[]>

export interface BoardState {
  habits: Habit[]
  history: History
}

export const HABIT_COLORS = [
  '#10b981',
  '#0ea5e9',
  '#8b5cf6',
  '#f59e0b',
  '#ec4899',
  '#ef4444',
  '#14b8a6',
  '#f97316',
]
