import { useState } from 'react'
import type { FormEvent } from 'react'
import type { TodoInput, TodoPriority } from '../../types'
import './TodoForm.css'

export interface TodoFormProps {
  onAdd: (input: TodoInput) => void
}

function TodoForm({ onAdd }: TodoFormProps) {
  const [text, setText] = useState('')
  const [priority, setPriority] = useState<TodoPriority>('medium')
  const [dueDate, setDueDate] = useState('')

  const canSubmit = text.trim().length > 0

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSubmit) return
    onAdd({ text: text.trim(), priority, dueDate: dueDate || null })
    setText('')
    setPriority('medium')
    setDueDate('')
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        className="todo-form__text"
        type="text"
        placeholder="What needs to be done?"
        aria-label="New todo text"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <label className="todo-form__field">
        <span className="todo-form__label">Priority</span>
        <select
          value={priority}
          onChange={(event) => setPriority(event.target.value as TodoPriority)}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </label>
      <label className="todo-form__field">
        <span className="todo-form__label">Due</span>
        <input
          type="date"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
        />
      </label>
      <button type="submit" className="todo-form__submit" disabled={!canSubmit}>
        Add
      </button>
    </form>
  )
}

export default TodoForm
