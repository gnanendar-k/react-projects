import { COLUMNS, tagById } from '../../data/board'
import { formatCreated, formatDateKey, isOverdue } from '../../utils/date'
import type { Task } from '../../types'
import type { ColumnId } from '../../types'
import './task-card.css'

interface TaskCardProps {
  task: Task
  columnId: ColumnId
  draggable: boolean
  onDragOverCard: (columnId: ColumnId, taskId: string) => void
  onDragStart: (taskId: string) => void
  onDragEnd: () => void
  onEdit: (task: Task) => void
  onMove: (taskId: string, delta: -1 | 1) => void
}

function TaskCard({
  task,
  columnId,
  draggable,
  onDragOverCard,
  onDragStart,
  onDragEnd,
  onEdit,
  onMove,
}: TaskCardProps) {
  const tag = tagById(task.tag)
  const columnIndex = COLUMNS.findIndex((column) => column.id === columnId)
  const canMoveLeft = columnIndex > 0
  const canMoveRight = columnIndex < COLUMNS.length - 1
  const overdue = isOverdue(task)

  return (
    <article
      className="task-card"
      draggable={draggable}
      onClick={() => onEdit(task)}
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', task.id)
        event.dataTransfer.effectAllowed = 'move'
        onDragStart(task.id)
      }}
      onDragEnd={onDragEnd}
      onDragOver={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onDragOverCard(columnId, task.id)
      }}
    >
      <div className="task-card__top">
        <span className="task-card__tag" style={{ color: tag.color, borderColor: tag.color }}>
          {tag.label}
        </span>
        <div className="task-card__move">
          <button
            type="button"
            className="task-card__move-btn"
            aria-label="Move to previous column"
            disabled={!canMoveLeft}
            onClick={(event) => {
              event.stopPropagation()
              onMove(task.id, -1)
            }}
          >
            ◀
          </button>
          <button
            type="button"
            className="task-card__move-btn"
            aria-label="Move to next column"
            disabled={!canMoveRight}
            onClick={(event) => {
              event.stopPropagation()
              onMove(task.id, 1)
            }}
          >
            ▶
          </button>
        </div>
      </div>

      <h4 className="task-card__title">{task.title}</h4>
      {task.description !== '' && <p className="task-card__description">{task.description}</p>}

      <footer className="task-card__footer">
        {task.dueDate !== '' && (
          <span className={`task-card__due${overdue ? ' task-card__due--overdue' : ''}`}>
            {overdue ? 'Overdue: ' : 'Due '}
            {formatDateKey(task.dueDate)}
          </span>
        )}
        <span className="task-card__created">{formatCreated(task.createdAt)}</span>
      </footer>
    </article>
  )
}

export default TaskCard
