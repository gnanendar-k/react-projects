import { useState } from 'react'
import { EVENT_COLORS } from '../../types'
import type { CalendarEvent, Occurrence } from '../../types'
import { conflictsWith } from '../../utils/calendar'
import './event-form.css'

interface EventFormProps {
  events: CalendarEvent[]
  occurrence: Occurrence | null
  defaultDate: string
  onSave: (draft: CalendarEvent) => void
  onDelete: (id: string) => void
  onClose: () => void
}

function EventForm({ events, occurrence, defaultDate, onSave, onDelete, onClose }: EventFormProps) {
  const existing = occurrence?.event ?? null
  const [title, setTitle] = useState(existing?.title ?? '')
  const [date, setDate] = useState(existing?.date ?? defaultDate)
  const [allDay, setAllDay] = useState(existing?.allDay ?? false)
  const [start, setStart] = useState(existing?.start ?? '09:00')
  const [end, setEnd] = useState(existing?.end ?? '10:00')
  const [recurring, setRecurring] = useState(existing?.recurring ?? false)
  const [color, setColor] = useState(existing?.color ?? EVENT_COLORS[0])

  const timedInvalid = !allDay && start >= end

  const draft: CalendarEvent = {
    id: existing?.id ?? 'new',
    title: title.trim(),
    date,
    allDay,
    start: allDay ? null : start,
    end: allDay ? null : end,
    color,
    recurring,
  }

  const hasConflict = conflictsWith(events, draft)

  const valid = title.trim() !== '' && date !== '' && !timedInvalid

  const submit = () => {
    if (!valid) return
    onSave(draft)
  }

  return (
    <div className="event-form__backdrop" onClick={onClose}>
      <form
        className="event-form"
        onClick={(event) => event.stopPropagation()}
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <h2 className="event-form__heading">{existing ? 'Edit event' : 'New event'}</h2>

        <label className="event-form__field">
          <span className="event-form__label">Title</span>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Event title"
            autoFocus
          />
        </label>

        <label className="event-form__field">
          <span className="event-form__label">Date</span>
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>

        <label className="event-form__check">
          <input type="checkbox" checked={allDay} onChange={(event) => setAllDay(event.target.checked)} />
          All day
        </label>

        {!allDay && (
          <div className="event-form__row">
            <label className="event-form__field">
              <span className="event-form__label">Start</span>
              <input type="time" value={start} onChange={(event) => setStart(event.target.value)} />
            </label>
            <label className="event-form__field">
              <span className="event-form__label">End</span>
              <input type="time" value={end} onChange={(event) => setEnd(event.target.value)} />
            </label>
          </div>
        )}

        {timedInvalid && <p className="event-form__error">End must be after start.</p>}
        {hasConflict && (
          <p className="event-form__error">Overlaps another event on this day. Save anyway?</p>
        )}

        <label className="event-form__check">
          <input
            type="checkbox"
            checked={recurring}
            onChange={(event) => setRecurring(event.target.checked)}
          />
          Repeats every week
        </label>

        <div className="event-form__field">
          <span className="event-form__label">Color</span>
          <div className="event-form__colors">
            {EVENT_COLORS.map((swatch) => (
              <button
                key={swatch}
                type="button"
                className={`event-form__swatch${color === swatch ? ' event-form__swatch--active' : ''}`}
                style={{ background: swatch }}
                aria-label={`Color ${swatch}`}
                onClick={() => setColor(swatch)}
              />
            ))}
          </div>
        </div>

        <div className="event-form__actions">
          <div className="event-form__left">
            {existing && (
              <button
                type="button"
                className="event-form__delete"
                onClick={() => onDelete(existing.id)}
              >
                Delete
              </button>
            )}
          </div>
          <button type="button" className="event-form__cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="event-form__save" disabled={!valid}>
            {existing ? 'Save changes' : 'Add event'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default EventForm
