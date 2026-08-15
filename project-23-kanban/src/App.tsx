import { useCallback, useMemo, useState } from 'react'
import { buildSeedBoard } from './data/seed'
import { useLocalStorageState } from './hooks/useLocalStorageState'
import {
  addTask,
  boardStats,
  moveTask,
  removeTask,
  searchTasks,
  tasksInColumn,
  updateTask,
} from './utils/board'
import { todayKey } from './utils/dates'
import type { Board, Task } from './types'
import BoardHeader from './components/BoardHeader/BoardHeader'
import ColumnView from './components/ColumnView/ColumnView'
import TaskForm from './components/TaskForm/TaskForm'
import type { DragOver } from './components/ColumnView/ColumnView'
import './App.css'

interface FormState {
  open: boolean
  task: Task | null
  columnId: string
}

function App() {
  const [board, setBoard] = useLocalStorageState<Board>('kanban-board', buildSeedBoard)
  const [query, setQuery] = useState('')
  const [form, setForm] = useState<FormState>({ open: false, task: null, columnId: '' })
  const [dragOver, setDragOver] = useState<DragOver | null>(null)

  const today = useMemo(todayKey, [])
  const stats = useMemo(() => boardStats(board, today), [board, today])
  const visibleTasks = useMemo(() => searchTasks(board.tasks, query), [board.tasks, query])

  const handleSave = useCallback(
    (draft: Task) => {
      setBoard((prev) => {
        if (draft.id === 'new') {
          return addTask(prev, { ...draft, id: crypto.randomUUID() })
        }
        return updateTask(prev, draft)
      })
      setForm((prev) => ({ ...prev, open: false }))
    },
    [setBoard],
  )

  const handleDelete = useCallback(
    (id: string) => {
      setBoard((prev) => removeTask(prev, id))
      setForm((prev) => ({ ...prev, open: false }))
    },
    [setBoard],
  )

  const handleMoveTask = useCallback(
    (taskId: string, fromColumnId: string, toColumnId: string, index: number) => {
      if (fromColumnId === toColumnId) {
        const col = board.tasks
          .filter((task) => task.columnId === fromColumnId)
          .findIndex((task) => task.id === taskId)
        if (col === index) {
          setDragOver(null)
          return
        }
      }
      setBoard((prev) => moveTask(prev, taskId, toColumnId, index))
      setDragOver(null)
    },
    [board.tasks, setBoard],
  )

  const openNew = useCallback((columnId: string) => {
    setForm({ open: true, task: null, columnId })
  }, [])

  const openEdit = useCallback((task: Task) => {
    setForm({ open: true, task, columnId: task.columnId })
  }, [])

  const defaultColumnId = board.columns[0]?.id ?? ''

  return (
    <div className="app">
      <header className="app__header">
        <span className="app__logo">☷</span>
        <div className="app__heading">
          <h1 className="app__title">Kanban Board</h1>
          <BoardHeader
            stats={stats}
            query={query}
            onQuery={setQuery}
            onNewTask={() => openNew(defaultColumnId)}
          />
        </div>
      </header>

      <main className="board">
        {board.columns.map((column) => (
          <ColumnView
            key={column.id}
            column={column}
            tasks={tasksInColumn({ ...board, tasks: visibleTasks }, column.id)}
            count={tasksInColumn(board, column.id).length}
            dragOver={dragOver}
            onDragOverSlot={(columnId, index) => setDragOver({ columnId, index })}
            onDragEnd={() => setDragOver(null)}
            onAddTask={() => openNew(column.id)}
            onEditTask={openEdit}
            onMoveTask={handleMoveTask}
          />
        ))}
      </main>

      {form.open && (
        <TaskForm
          task={form.task}
          defaultColumnId={form.columnId}
          columns={board.columns}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={() => setForm((prev) => ({ ...prev, open: false }))}
        />
      )}
    </div>
  )
}

export default App
