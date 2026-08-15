export type Priority = 'low' | 'medium' | 'high'

export interface Task {
  id: string
  title: string
  description: string
  labels: string[]
  priority: Priority
  dueDate: string | null
  columnId: string
}

export interface Column {
  id: string
  title: string
  color: string
  isDone?: boolean
}

export interface Board {
  columns: Column[]
  tasks: Task[]
}

export const PRIORITIES: Priority[] = ['low', 'medium', 'high']

export const LABEL_COLORS = [
  '#0ea5e9',
  '#8b5cf6',
  '#f59e0b',
  '#10b981',
  '#ef4444',
  '#ec4899',
]
