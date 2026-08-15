export type TodoPriority = 'low' | 'medium' | 'high'

export type TodoFilter = 'all' | 'active' | 'completed'

export interface Todo {
  id: string
  text: string
  completed: boolean
  priority: TodoPriority
  dueDate: string | null
  createdAt: number
}

export type TodoInput = Omit<Todo, 'id' | 'completed' | 'createdAt'>
