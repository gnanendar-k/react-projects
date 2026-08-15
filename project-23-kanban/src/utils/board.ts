import type { Board, Task } from '../types'
import { addDaysKey, formatShort, isBefore, isSameKey, todayKey } from './dates'

export function createTask(input: Omit<Task, 'id'>, id: string): Task {
  return { ...input, id }
}

/** Append a task to the board (lands at the end of its column). */
export function addTask(board: Board, task: Task): Board {
  return { ...board, tasks: [...board.tasks, task] }
}

/** Replace a task with the same id, keeping its position. */
export function updateTask(board: Board, task: Task): Board {
  return {
    ...board,
    tasks: board.tasks.map((item) => (item.id === task.id ? task : item)),
  }
}

export function removeTask(board: Board, taskId: string): Board {
  return { ...board, tasks: board.tasks.filter((item) => item.id !== taskId) }
}

/**
 * Move a task into a column at an index. Order within each column is derived
 * from array order, so this rebuilds the target column's list (dropping the
 * moved task first) and splices the task back in at the clamped index.
 */
export function moveTask(
  board: Board,
  taskId: string,
  toColumnId: string,
  index: number,
): Board {
  const task = board.tasks.find((item) => item.id === taskId)
  if (!task) return board
  const others = board.tasks.filter((item) => item.id !== taskId)
  const target = others.filter((item) => item.columnId === toColumnId)
  const rest = others.filter((item) => item.columnId !== toColumnId)
  const clamped = Math.max(0, Math.min(index, target.length))
  const moved: Task = { ...task, columnId: toColumnId }
  const next = [...target.slice(0, clamped), moved, ...target.slice(clamped)]
  return { ...board, tasks: [...rest, ...next] }
}

/** Tasks in a column, in board order. */
export function tasksInColumn(board: Board, columnId: string): Task[] {
  return board.tasks.filter((item) => item.columnId === columnId)
}

export type DueState = 'overdue' | 'soon' | 'upcoming' | 'none'

/** Relative due urgency for display. Overdue only counts outside done columns. */
export function dueState(task: Task, today: string = todayKey(), isDone: boolean = false): DueState {
  if (task.dueDate === null) return 'none'
  if (isDone) return 'none'
  if (isBefore(task.dueDate, today)) return 'overdue'
  if (!isBefore(addDaysKey(today, 3), task.dueDate) && !isSameKey(task.dueDate, today)) return 'soon'
  if (isSameKey(task.dueDate, today)) return 'soon'
  return 'upcoming'
}

/** Human label for a due date, relative to today. */
export function dueLabel(task: Task, today: string = todayKey()): string | null {
  const due = task.dueDate
  if (due === null) return null
  if (isSameKey(due, today)) return 'Today'
  if (isSameKey(addDaysKey(today, 1), due)) return 'Tomorrow'
  if (isBefore(due, today)) return `Overdue ${formatShort(due)}`
  return formatShort(due)
}

export function columnIsDone(board: Board, columnId: string): boolean {
  const column = board.columns.find((item) => item.id === columnId)
  return column?.isDone === true
}

export interface BoardStats {
  total: number
  inProgress: number
  overdue: number
  done: number
}

export function boardStats(board: Board, today: string = todayKey()): BoardStats {
  let inProgress = 0
  let done = 0
  let overdue = 0
  for (const task of board.tasks) {
    const isDone = columnIsDone(board, task.columnId)
    if (isDone) done += 1
    else inProgress += 1
    if (dueState(task, today, isDone) === 'overdue') overdue += 1
  }
  return { total: board.tasks.length, inProgress, done, overdue }
}

/** Case-insensitive match across title, description and labels. */
export function searchTasks(tasks: Task[], query: string): Task[] {
  const q = query.trim().toLowerCase()
  if (q === '') return tasks
  return tasks.filter((task) => {
    if (task.title.toLowerCase().includes(q)) return true
    if (task.description.toLowerCase().includes(q)) return true
    return task.labels.some((label) => label.toLowerCase().includes(q))
  })
}
