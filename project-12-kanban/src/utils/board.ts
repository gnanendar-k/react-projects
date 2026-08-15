import type { BoardState, ColumnId } from '../types'

/**
 * Moves a task into `toColumn`, inserting it before the task with
 * `beforeTaskId` (or appending when it is null). Pure — returns a new
 * board state and never mutates the input.
 */
export function moveTask(
  board: BoardState,
  taskId: string,
  toColumn: ColumnId,
  beforeTaskId: string | null,
): BoardState {
  const fromColumn = (Object.keys(board) as ColumnId[]).find((column) =>
    board[column].some((task) => task.id === taskId),
  )
  if (fromColumn === undefined) return board

  const task = board[fromColumn].find((item) => item.id === taskId)
  if (!task) return board

  const removedFromSource = board[fromColumn].filter((item) => item.id !== taskId)
  const sourceMinusTask = toColumn === fromColumn ? removedFromSource : board[toColumn]
  const targetMinusTask = sourceMinusTask.filter((item) => item.id !== taskId)

  let index = beforeTaskId
    ? targetMinusTask.findIndex((item) => item.id === beforeTaskId)
    : targetMinusTask.length
  if (index === -1) index = targetMinusTask.length

  const nextColumn = [
    ...targetMinusTask.slice(0, index),
    task,
    ...targetMinusTask.slice(index),
  ]

  return {
    ...board,
    [fromColumn]: removedFromSource,
    [toColumn]: nextColumn,
  }
}

export function countTasks(board: BoardState): number {
  return Object.values(board).reduce((total, tasks) => total + tasks.length, 0)
}

export function columnOfTask(board: BoardState, taskId: string): ColumnId | null {
  const column = (Object.keys(board) as ColumnId[]).find((key) =>
    board[key].some((task) => task.id === taskId),
  )
  return column ?? null
}
