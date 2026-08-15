import type { Task } from '../../types'
import { LABEL_COLORS } from '../../types'
import { dueLabel, dueState } from '../../utils/board'
import './task-card.css'

const PRIORITY_COLORS = {
  low: '#16a34a',
  medium: '#f59e0b',
  high: '#ef4444',
} as const

interface TaskCardProps {
  task: Task
  isDone: boolean
  onDragStart: (event: React.DragEvent) => void
  onDragEnd: () => void
  onClick: () => void
}

function TaskCard({ task, isDone, onDragStart, onDragEnd, onClick }: TaskCardProps) {
  const today = new Date()
  const todayKey = today.toISOString().slice(0, 10)
  const state = dueState(task, todayKey, isDone)
  const label = dueLabel(task, todayKey)
  const priorityLabel = { low: 'Low', medium: 'Medium', high: 'High' }[task.priority]

  return (
    <button
      type="button"
      className="task-card"
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onClick}
    >
      <div className="task-card__row">
        <span
          className="task-card__priority"
          style={{ background: PRIORITY_COLORS[task.priority] }}
          title={`Priority: ${priorityLabel}`}
        />
        <span className="task-card__title">{task.title}</span>
      </div>

      {task.description !== '' && (
        <p className="task-card__description">{task.description}</p>
      )}

      {task.labels.length > 0 && (
        <div className="task-card__labels">
          {task.labels.map((labelText, index) => (
            <span
              key={labelText}
              className="task-card__label"
              style={{
                color: LABEL_COLORS[index % LABEL_COLORS.length],
                borderColor: LABEL_COLORS[index % LABEL_COLORS.length],
              }}
            >
              {labelText}
            </span>
          ))}
        </div>
      )}

      {label !== null && (
        <span
          className={`task-card__due task-card__due--${state}`}
          title={`Due ${task.dueDate}`}
        >
          ◷ {label}
        </span>
      )}
    </button>
  )
}

export default TaskCard
