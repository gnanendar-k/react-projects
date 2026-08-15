import { useState } from 'react'
import type { Todo } from '../../types'
import './todo-item.css'

export interface TodoItemProps {
  todo: Todo
  onToggle: (id: string) => void
  onEdit: (id: string, text: string) => void
  onDelete: (id: string) => void
}

function formatDueDate(dueDate: string): string {
  return new Date(`${dueDate}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

function TodoItem({ todo, onToggle, onEdit, onDelete }: TodoItemProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.text)

  const today = new Date().toISOString().slice(0, 10)
  const overdue = todo.dueDate !== null && todo.dueDate < today && !todo.completed

  function handleToggle() {
    if (editing) return
    onToggle(todo.id)
  }

  function handleSave() {
    const text = draft.trim()
    if (text.length > 0) onEdit(todo.id, text)
    setEditing(false)
  }

  function handleCancel() {
    setDraft(todo.text)
    setEditing(false)
  }

  return (
    <li
      className={`todo-item${todo.completed ? ' todo-item--completed' : ''}${
        overdue ? ' todo-item--overdue' : ''
      }`}
      onClick={handleToggle}
    >
      <input
        type="checkbox"
        className="todo-item__checkbox"
        checked={todo.completed}
        aria-label={`Mark "${todo.text}" as ${todo.completed ? 'active' : 'completed'}`}
        onClick={(event) => event.stopPropagation()}
        onChange={() => onToggle(todo.id)}
      />

      {editing ? (
        <input
          className="todo-item__edit-input"
          type="text"
          autoFocus
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') handleSave()
            if (event.key === 'Escape') handleCancel()
          }}
        />
      ) : (
        <span className="todo-item__text">{todo.text}</span>
      )}

      {todo.dueDate && (
        <span className={`todo-item__due${overdue ? ' todo-item__due--overdue' : ''}`}>
          {formatDueDate(todo.dueDate)}
        </span>
      )}

      <span className={`todo-item__priority todo-item__priority--${todo.priority}`}>
        {todo.priority}
      </span>

      {editing ? (
        <>
          <button type="button" className="todo-item__button" onClick={handleSave}>
            Save
          </button>
          <button
            type="button"
            className="todo-item__button todo-item__button--quiet"
            onClick={handleCancel}
          >
            Cancel
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            className="todo-item__button"
            aria-label={`Edit "${todo.text}"`}
            onClick={(event) => {
              event.stopPropagation()
              setDraft(todo.text)
              setEditing(true)
            }}
          >
            Edit
          </button>
          <button
            type="button"
            className="todo-item__button todo-item__button--danger"
            aria-label={`Delete "${todo.text}"`}
            onClick={(event) => {
              event.stopPropagation()
              onDelete(todo.id)
            }}
          >
            Delete
          </button>
        </>
      )}
    </li>
  )
}

export default TodoItem
