import type { Occurrence } from '../../types'
import { formatTime } from '../../utils/calendar'
import './event-chip.css'

interface EventChipProps {
  occurrence: Occurrence
  draggable: boolean
  onClick: () => void
  onDragStart: (event: React.DragEvent) => void
}

function EventChip({ occurrence, draggable, onClick, onDragStart }: EventChipProps) {
  const { event } = occurrence
  return (
    <button
      type="button"
      className={`event-chip${event.allDay ? ' event-chip--all-day' : ''}`}
      style={{ '--event-color': event.color } as React.CSSProperties}
      draggable={draggable}
      onDragStart={onDragStart}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      title={event.title}
    >
      {!event.allDay && event.start !== null && (
        <span className="event-chip__time">{formatTime(event.start)}</span>
      )}
      <span className="event-chip__title">{event.title}</span>
      {event.recurring && (
        <span className="event-chip__recur" aria-label="Repeats weekly">
          ↻
        </span>
      )}
    </button>
  )
}

export default EventChip
