import type { Column, Task } from '../../types'
import TaskCard from '../TaskCard/TaskCard'
import './column-view.css'

export interface DragOver {
  columnId: string
  index: number
}

interface ColumnViewProps {
  column: Column
  tasks: Task[]
  count: number
  dragOver: DragOver | null
  onDragOverSlot: (columnId: string, index: number) => void
  onDragEnd: () => void
  onAddTask: () => void
  onEditTask: (task: Task) => void
  onMoveTask: (taskId: string, fromColumnId: string, toColumnId: string, index: number) => void
}

function ColumnView({
  column,
  tasks,
  count,
  dragOver,
  onDragOverSlot,
  onDragEnd,
  onAddTask,
  onEditTask,
  onMoveTask,
}: ColumnViewProps) {
  const isOver = (index: number) =>
    dragOver !== null && dragOver.columnId === column.id && dragOver.index === index

  const handleDrop =
    (columnId: string, index: number) => (event: React.DragEvent) => {
      event.preventDefault()
      const raw = event.dataTransfer.getData('text/plain')
      if (!raw) return
      try {
        const { taskId, fromColumnId } = JSON.parse(raw) as {
          taskId: string
          fromColumnId: string
        }
        if (taskId === '') return
        onMoveTask(taskId, fromColumnId, columnId, index)
      } catch {
        // malformed payload
      }
    }

  const indicator = (index: number) => (
    <div
      className={`column__indicator${isOver(index) ? ' column__indicator--active' : ''}`}
      onDragOver={(event) => {
        event.preventDefault()
        onDragOverSlot(column.id, index)
      }}
      onDragLeave={onDragEnd}
      onDrop={handleDrop(column.id, index)}
    />
  )

  return (
    <section className="column" style={{ '--column-color': column.color } as React.CSSProperties}>
      <header className="column__header">
        <span className="column__dot" />
        <h2 className="column__title">{column.title}</h2>
        <span className="column__count">{count}</span>
      </header>

      <div
        className={`column__body${isOver(0) ? ' column__body--over' : ''}`}
        onDragOver={(event) => {
          event.preventDefault()
          if (tasks.length === 0) onDragOverSlot(column.id, 0)
        }}
        onDrop={handleDrop(column.id, 0)}
      >
        {tasks.map((task, index) => (
          <div className="column__slot" key={task.id}>
            {indicator(index)}
            <TaskCard
              task={task}
              isDone={column.isDone === true}
              onDragStart={(event) => {
                event.stopPropagation()
                event.dataTransfer.setData(
                  'text/plain',
                  JSON.stringify({ taskId: task.id, fromColumnId: task.columnId }),
                )
                event.dataTransfer.effectAllowed = 'move'
              }}
              onDragEnd={onDragEnd}
              onClick={() => onEditTask(task)}
            />
          </div>
        ))}
        {tasks.length > 0 ? (
          indicator(tasks.length)
        ) : (
          <div className="column__empty">No tasks yet — drag one here</div>
        )}
      </div>

      <button type="button" className="column__add" onClick={onAddTask}>
        + Add task
      </button>
    </section>
  )
}

export default ColumnView
