import { Fragment } from 'react'
import TaskCard from '../TaskCard/TaskCard'
import type { DropTarget, Task } from '../../types'
import type { Column, ColumnId } from '../../types'
import './board-column.css'

interface BoardColumnProps {
  column: Column
  tasks: Task[]
  dragActive: boolean
  dropTarget: DropTarget | null
  onDragOverColumn: (columnId: ColumnId) => void
  onDrop: (columnId: ColumnId) => void
  onDragOverCard: (columnId: ColumnId, taskId: string) => void
  onDragStart: (taskId: string) => void
  onDragEnd: () => void
  onEdit: (task: Task) => void
  onMove: (taskId: string, delta: -1 | 1) => void
  onAdd: (columnId: ColumnId) => void
}

function BoardColumn({
  column,
  tasks,
  dragActive,
  dropTarget,
  onDragOverColumn,
  onDrop,
  onDragOverCard,
  onDragStart,
  onDragEnd,
  onEdit,
  onMove,
  onAdd,
}: BoardColumnProps) {
  const isDragOver = dragActive && dropTarget?.columnId === column.id

  return (
    <section
      className={`board-column${isDragOver ? ' board-column--drag-over' : ''}`}
      onDragOver={(event) => {
        if (!dragActive) return
        event.preventDefault()
        onDragOverColumn(column.id)
      }}
      onDrop={(event) => {
        if (!dragActive) return
        event.preventDefault()
        onDrop(column.id)
      }}
    >
      <header className="board-column__header">
        <h2 className="board-column__title">{column.title}</h2>
        <span className="board-column__count">{tasks.length}</span>
        <button
          type="button"
          className="board-column__add"
          aria-label={`Add task to ${column.title}`}
          onClick={() => onAdd(column.id)}
        >
          +
        </button>
      </header>

      <div className="board-column__list">
        {tasks.length === 0 && !dragActive && (
          <p className="board-column__empty">No tasks yet</p>
        )}

        {tasks.map((task) => (
          <Fragment key={task.id}>
            {dropTarget?.columnId === column.id &&
              dropTarget.beforeTaskId === task.id &&
              dragActive && <div className="board-column__indicator" />}
            <TaskCard
              task={task}
              columnId={column.id}
              draggable={dragActive}
              onDragOverCard={onDragOverCard}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onEdit={onEdit}
              onMove={onMove}
            />
          </Fragment>
        ))}

        {dropTarget?.columnId === column.id && dropTarget.beforeTaskId === null && dragActive && (
          <div className="board-column__indicator" />
        )}

        {tasks.length === 0 && dragActive && isDragOver && (
          <p className="board-column__drop-hint">Drop here</p>
        )}
      </div>
    </section>
  )
}

export default BoardColumn
