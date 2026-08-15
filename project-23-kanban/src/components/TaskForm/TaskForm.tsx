import { useState } from 'react'
import type { Column, Priority, Task } from '../../types'
import { PRIORITIES } from '../../types'
import './task-form.css'

interface TaskFormProps {
  task: Task | null
  defaultColumnId: string
  columns: Column[]
  onSave: (draft: Task) => void
  onDelete: (id: string) => void
  onClose: () => void
}

const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

function TaskForm({ task, defaultColumnId, columns, onSave, onDelete, onClose }: TaskFormProps) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [labelsText, setLabelsText] = useState(task?.labels.join(', ') ?? '')
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'medium')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
  const [columnId, setColumnId] = useState(task?.columnId ?? defaultColumnId)

  const labels = labelsText
    .split(',')
    .map((label) => label.trim())
    .filter((label) => label !== '')

  const valid = title.trim() !== ''

  const submit = () => {
    if (!valid) return
    const draft: Task = {
      id: task?.id ?? 'new',
      title: title.trim(),
      description: description.trim(),
      labels,
      priority,
      dueDate: dueDate === '' ? null : dueDate,
      columnId,
    }
    onSave(draft)
  }

  return (
    <div className="task-form__backdrop" onClick={onClose}>
      <form
        className="task-form"
        onClick={(event) => event.stopPropagation()}
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <h2 className="task-form__heading">{task ? 'Edit task' : 'New task'}</h2>

        <label className="task-form__field">
          <span className="task-form__label">Title</span>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Task title"
            autoFocus
          />
        </label>

        <label className="task-form__field">
          <span className="task-form__label">Description</span>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            placeholder="Optional details"
          />
        </label>

        <div className="task-form__row">
          <label className="task-form__field">
            <span className="task-form__label">Priority</span>
            <select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}>
              {PRIORITIES.map((value) => (
                <option key={value} value={value}>
                  {PRIORITY_LABELS[value]}
                </option>
              ))}
            </select>
          </label>

          <label className="task-form__field">
            <span className="task-form__label">Due date</span>
            <input
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />
          </label>
        </div>

        <label className="task-form__field">
          <span className="task-form__label">Labels</span>
          <input
            type="text"
            value={labelsText}
            onChange={(event) => setLabelsText(event.target.value)}
            placeholder="bug, ui, design"
          />
        </label>

        <label className="task-form__field">
          <span className="task-form__label">Column</span>
          <select value={columnId} onChange={(event) => setColumnId(event.target.value)}>
            {columns.map((column) => (
              <option key={column.id} value={column.id}>
                {column.title}
              </option>
            ))}
          </select>
        </label>

        <div className="task-form__actions">
          <div className="task-form__left">
            {task && (
              <button
                type="button"
                className="task-form__delete"
                onClick={() => onDelete(task.id)}
              >
                Delete
              </button>
            )}
          </div>
          <button type="button" className="task-form__cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="task-form__save" disabled={!valid}>
            {task ? 'Save changes' : 'Add task'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default TaskForm
