import { useState } from 'react'
import type { Habit } from '../../types'
import { HABIT_COLORS } from '../../types'
import './habit-form.css'

interface HabitFormProps {
  habit: Habit | null
  onSave: (draft: Habit) => void
  onDelete: (id: string) => void
  onClose: () => void
}

function HabitForm({ habit, onSave, onDelete, onClose }: HabitFormProps) {
  const [name, setName] = useState(habit?.name ?? '')
  const [color, setColor] = useState(habit?.color ?? HABIT_COLORS[0])

  const valid = name.trim() !== ''

  const submit = () => {
    if (!valid) return
    onSave({ id: habit?.id ?? 'new', name: name.trim(), color })
  }

  return (
    <div className="habit-form__backdrop" onClick={onClose}>
      <form
        className="habit-form"
        onClick={(event) => event.stopPropagation()}
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <h2 className="habit-form__heading">{habit ? 'Edit habit' : 'New habit'}</h2>

        <label className="habit-form__field">
          <span className="habit-form__label">Name</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Morning run"
            autoFocus
          />
        </label>

        <div className="habit-form__field">
          <span className="habit-form__label">Color</span>
          <div className="habit-form__colors">
            {HABIT_COLORS.map((swatch) => (
              <button
                key={swatch}
                type="button"
                className={`habit-form__swatch${color === swatch ? ' habit-form__swatch--active' : ''}`}
                style={{ background: swatch }}
                aria-label={`Color ${swatch}`}
                onClick={() => setColor(swatch)}
              />
            ))}
          </div>
        </div>

        <div className="habit-form__actions">
          <div className="habit-form__left">
            {habit && (
              <button
                type="button"
                className="habit-form__delete"
                onClick={() => onDelete(habit.id)}
              >
                Delete habit
              </button>
            )}
          </div>
          <button type="button" className="habit-form__cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="habit-form__save" disabled={!valid}>
            {habit ? 'Save changes' : 'Add habit'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default HabitForm
