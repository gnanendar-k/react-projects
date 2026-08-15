import { useCallback } from 'react'
import { useLocalStorageState } from './useLocalStorageState'
import { moveTask } from '../utils/board'
import type { BoardState, ColumnId, TagId, Task, TaskDraft } from '../types'

function daysFromNow(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

function daysAgo(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date.toISOString()
}

function seedBoard(): BoardState {
  const task = (
    title: string,
    description: string,
    tag: TagId,
    createdAtDaysAgo: number,
    dueDaysFromNow?: number,
  ): Task => ({
    id: crypto.randomUUID(),
    title,
    description,
    tag,
    createdAt: daysAgo(createdAtDaysAgo),
    dueDate: dueDaysFromNow === undefined ? '' : daysFromNow(dueDaysFromNow),
  })

  return {
    backlog: [
      task('Write v2 PRD', 'Product requirements for the next major release.', 'feature', 2, 12),
      task('Refactor auth middleware', 'Extract session handling into a reusable module.', 'chore', 5),
    ],
    todo: [
      task('Fix mobile nav overflow', 'Menu items wrap awkwardly on small screens.', 'bug', 1, 3),
      task('Design empty states', 'Illustrations and copy for zero-state views.', 'design', 4, 7),
    ],
    'in-progress': [
      task('Ship onboarding flow', 'Guided setup with email + workspace creation.', 'feature', 0, 1),
      task('Upgrade to React 19', 'Bump dependencies and resolve breaking changes.', 'chore', 6),
    ],
    done: [
      task('Set up CI pipeline', 'Lint, typecheck and build on every pull request.', 'chore', 9),
      task('Fix login redirect bug', 'Users stayed on a blank page after signing in.', 'bug', 12),
    ],
  }
}

export function useKanban() {
  const [board, setBoard] = useLocalStorageState<BoardState>('kanban-board', seedBoard)

  const add = useCallback(
    (column: ColumnId, draft: TaskDraft) => {
      const task: Task = { ...draft, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
      setBoard((current) => ({ ...current, [column]: [task, ...current[column]] }))
      return task
    },
    [setBoard],
  )

  const update = useCallback(
    (taskId: string, draft: TaskDraft) => {
      setBoard((current) => {
        const column = (Object.keys(current) as ColumnId[]).find((key) =>
          current[key].some((task) => task.id === taskId),
        )
        if (!column) return current
        return {
          ...current,
          [column]: current[column].map((task) =>
            task.id === taskId ? { ...task, ...draft } : task,
          ),
        }
      })
    },
    [setBoard],
  )

  const remove = useCallback(
    (taskId: string) => {
      setBoard((current) => {
        const column = (Object.keys(current) as ColumnId[]).find((key) =>
          current[key].some((task) => task.id === taskId),
        )
        if (!column) return current
        return { ...current, [column]: current[column].filter((task) => task.id !== taskId) }
      })
    },
    [setBoard],
  )

  const move = useCallback(
    (taskId: string, toColumn: ColumnId, beforeTaskId: string | null) => {
      setBoard((current) => moveTask(current, taskId, toColumn, beforeTaskId))
    },
    [setBoard],
  )

  return { board, add, update, remove, move }
}
