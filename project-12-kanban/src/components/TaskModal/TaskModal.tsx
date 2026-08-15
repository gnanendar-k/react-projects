import { useEffect, useState } from 'react'
import { COLUMNS, TAGS } from '../../data/board'
import type { ColumnId, TagId, Task, TaskDraft } from '../../types'
import './task-modal.css'

interface TaskModalProps {
  task: Task | null
  initialColumn: ColumnId
  onSubmit: (draft: TaskDraft, columnId: ColumnId) => void
  onDelete: (taskId: string) => void
  onClose: () => void
}

function TaskModal({ task, initialColumn, onSubmit, onDelete, onClose }: TaskModalProps) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [tag, setTag] = useState<TagId>(task?.tag ?? 'feature')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
  const [column, setColumn] = useState<ColumnId>(initialColumn)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (title.trim() === '') {
      setError('Please enter a title.')
      return
    }
    setError(null)
    onSubmit(
      {
        title: title.trim(),
        description: description.trim(),
        tag,
        dueDate,
      },
      column,
    )
  }

  return (
    <div className="task-modal__overlay" onClick={onClose}>
      <div
        className="task-modal"
        role="dialog"
        aria-modal="true"
        aria-label={task ? 'Edit task' : 'New task'}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="task-modal__header">
          <h2 className="task-modal__title">{task ? 'Edit task' : 'New task'}</h2>
          <button
            type="button"
            className="task-modal__close"
            aria-label="Close"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <form className="task-modal__form" onSubmit={handleSubmit} noValidate>
          <label className="task-modal__field">
            <span className="task-modal__label">Title</span>
            <input
              className="task-modal__input"
              type="text"
              value={title}
              placeholder="e.g. Fix the login screen"
              autoFocus
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>

          <label className="task-modal__field">
            <span className="task-modal__label">Description</span>
            <textarea
              className="task-modal__input task-modal__textarea"
              value={description}
              rows={3}
              placeholder="Optional details…"
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>

          <div className="task-modal__row">
            <label className="task-modal__field">
              <span className="task-modal__label">Tag</span>
              <select
                className="task-modal__input"
                value={tag}
                onChange={(event) => setTag(event.target.value as TagId)}
              >
                {TAGS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="task-modal__field">
              <span className="task-modal__label">Due date</span>
              <input
                className="task-modal__input"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
            </label>
          </div>

          <label className="task-modal__field">
            <span className="task-modal__label">Column</span>
            <select
              className="task-modal__input"
              value={column}
              onChange={(event) => setColumn(event.target.value as ColumnId)}
            >
              {COLUMNS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>

          {error && <p className="task-modal__error">{error}</p>}

          <div className="task-modal__actions">
            <button type="submit" className="task-modal__submit">
              {task ? 'Save changes' : 'Add task'}
            </button>
            {task && (
              <button
                type="button"
                className="task-modal__delete"
                onClick={() => onDelete(task.id)}
              >
                Delete
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

export default TaskModal
