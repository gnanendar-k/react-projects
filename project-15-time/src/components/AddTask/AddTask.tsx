import { useState } from 'react'
import './add-task.css'

interface AddTaskProps {
  onAdd: (name: string) => void
}

function AddTask({ onAdd }: AddTaskProps) {
  const [value, setValue] = useState('')

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    onAdd(value)
    setValue('')
  }

  return (
    <form className="add-task" onSubmit={handleSubmit}>
      <input
        className="add-task__input"
        type="text"
        value={value}
        placeholder="Add a task…"
        aria-label="New task name"
        onChange={(event) => setValue(event.target.value)}
      />
      <button type="submit" className="add-task__button" disabled={value.trim() === ''}>
        Add
      </button>
    </form>
  )
}

export default AddTask
