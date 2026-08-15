import { useState } from 'react'
import { useKanban } from './hooks/useKanban'
import { COLUMNS } from './data/board'
import { columnOfTask } from './utils/board'
import Board from './components/Board/Board'
import BoardHeader from './components/BoardHeader/BoardHeader'
import TaskModal from './components/TaskModal/TaskModal'
import type { ColumnId, DropTarget, Task, TaskDraft } from './types'
import './app.css'

function App() {
  const { board, add, update, remove, move } = useKanban()
  const [search, setSearch] = useState('')
  const [dragTaskId, setDragTaskId] = useState<string | null>(null)
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null)
  const [modal, setModal] = useState<{ task: Task | null; column: ColumnId } | null>(null)

  const query = search.trim().toLowerCase()
  const isFiltering = query !== ''
  const dragActive = dragTaskId !== null && !isFiltering

  const handleDrop = (columnId: ColumnId) => {
    if (!dragTaskId) return
    const beforeTaskId = dropTarget?.columnId === columnId ? dropTarget.beforeTaskId : null
    move(dragTaskId, columnId, beforeTaskId)
    setDragTaskId(null)
    setDropTarget(null)
  }

  const handleDragOverColumn = (columnId: ColumnId) => {
    setDropTarget({ columnId, beforeTaskId: null })
  }

  const handleDragOverCard = (columnId: ColumnId, taskId: string) => {
    setDropTarget({ columnId, beforeTaskId: taskId })
  }

  const handleMove = (taskId: string, delta: -1 | 1) => {
    const current = columnOfTask(board, taskId)
    if (!current) return
    const index = COLUMNS.findIndex((column) => column.id === current)
    const target = COLUMNS[index + delta]
    if (!target) return
    move(taskId, target.id, null)
  }

  const handleSubmit = (draft: TaskDraft, columnId: ColumnId) => {
    if (modal?.task) {
      update(modal.task.id, draft)
      const current = columnOfTask(board, modal.task.id)
      if (current && current !== columnId) {
        move(modal.task.id, columnId, null)
      }
    } else {
      add(columnId, draft)
    }
    setModal(null)
  }

  const handleDelete = (taskId: string) => {
    remove(taskId)
    setModal(null)
  }

  return (
    <div className="app">
      <BoardHeader
        board={board}
        search={search}
        onSearchChange={setSearch}
        onAdd={() => setModal({ task: null, column: 'backlog' })}
      />

      {isFiltering && (
        <p className="app__hint">
          Showing results for “{query}”. Drag and drop is paused while searching.
        </p>
      )}

      <Board
        board={board}
        query={query}
        isFiltering={isFiltering}
        dragActive={dragActive}
        dropTarget={dropTarget}
        onDragOverColumn={handleDragOverColumn}
        onDrop={handleDrop}
        onDragOverCard={handleDragOverCard}
        onDragStart={setDragTaskId}
        onDragEnd={() => {
          setDragTaskId(null)
          setDropTarget(null)
        }}
        onEdit={(task) => setModal({ task, column: columnOfTask(board, task.id) ?? 'backlog' })}
        onMove={handleMove}
        onAdd={(columnId) => setModal({ task: null, column: columnId })}
      />

      {modal && (
        <TaskModal
          task={modal.task}
          initialColumn={modal.column}
          onSubmit={handleSubmit}
          onDelete={handleDelete}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  )
}

export default App
