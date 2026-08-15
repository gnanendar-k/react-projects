export type ColumnId = 'backlog' | 'todo' | 'in-progress' | 'done'

export type TagId = 'feature' | 'bug' | 'chore' | 'design' | 'idea'

export interface Column {
  id: ColumnId
  title: string
}

export interface Task {
  id: string
  title: string
  description: string
  tag: TagId
  createdAt: string
  dueDate: string
}

export type BoardState = Record<ColumnId, Task[]>

export interface TaskDraft {
  title: string
  description: string
  tag: TagId
  dueDate: string
}

export interface DropTarget {
  columnId: ColumnId
  beforeTaskId: string | null
}
