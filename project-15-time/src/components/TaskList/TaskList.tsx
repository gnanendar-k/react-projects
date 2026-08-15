import { useState } from 'react'
import { formatClock, formatDuration, taskSeconds } from '../../utils/time'
import type { Task, TimeEntry } from '../../types'
import './task-list.css'

interface TaskListProps {
  tasks: Task[]
  entries: TimeEntry[]
  now: number
  onToggle: (taskId: string) => void
  onRename: (taskId: string, name: string) => void
  onRemove: (taskId: string) => void
}

function TaskRow({
  task,
  entries,
  now,
  onToggle,
  onRename,
  onRemove,
}: {
  task: Task
  entries: TimeEntry[]
  now: number
  onToggle: (taskId: string) => void
  onRename: (taskId: string, name: string) => void
  onRemove: (taskId: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(task.name)
  const running = task.runningSince !== null
  const seconds = taskSeconds(task, entries, now)

  const handleRename = () => {
    onRename(task.id, draft)
    setEditing(false)
  }

  return (
    <li className={`task-row${running ? ' task-row--running' : ''}`}>
      <div className="task-row__name">
        {editing ? (
          <input
            className="task-row__edit-input"
            value={draft}
            autoFocus
            onChange={(event) => setDraft(event.target.value)}
            onBlur={handleRename}
            onKeyDown={(event) => {
              if (event.key === 'Enter') handleRename()
              if (event.key === 'Escape') {
                setDraft(task.name)
                setEditing(false)
              }
            }}
          />
        ) : (
          <span className="task-row__name-text">{task.name}</span>
        )}
        {!editing && (
          <button
            type="button"
            className="task-row__rename"
            aria-label={`Rename ${task.name}`}
            onClick={() => {
              setDraft(task.name)
              setEditing(true)
            }}
          >
            ✎
          </button>
        )}
      </div>

      <span
        className={`task-row__time${running ? ' task-row__time--running' : ''}`}
        title={running ? 'Running' : undefined}
      >
        {running && <span className="task-row__pulse" aria-hidden="true" />}
        {running ? formatClock(seconds) : formatDuration(seconds)}
      </span>

      <div className="task-row__actions">
        <button
          type="button"
          className={`task-row__toggle${running ? ' task-row__toggle--stop' : ''}`}
          onClick={() => onToggle(task.id)}
        >
          {running ? 'Stop' : 'Start'}
        </button>
        <button
          type="button"
          className="task-row__delete"
          aria-label={`Delete ${task.name}`}
          onClick={() => onRemove(task.id)}
        >
          ✕
        </button>
      </div>
    </li>
  )
}

function TaskList({ tasks, entries, now, onToggle, onRename, onRemove }: TaskListProps) {
  if (tasks.length === 0) {
    return <p className="task-list__empty">No tasks yet. Add one above to start tracking.</p>
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          entries={entries}
          now={now}
          onToggle={onToggle}
          onRename={onRename}
          onRemove={onRemove}
        />
      ))}
    </ul>
  )
}

export default TaskList
