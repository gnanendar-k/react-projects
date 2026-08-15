import type { Occurrence } from '../../types'
import {
  WEEKDAY_LABELS,
  isSameMonth,
  isToday,
  monthGrid,
  sortOccurrences,
} from '../../utils/calendar'
import EventChip from '../EventChip/EventChip'
import './month-view.css'

interface MonthViewProps {
  year: number
  month: number
  occurrencesByDay: Map<string, Occurrence[]>
  onNewEvent: (date: string) => void
  onEditEvent: (occurrence: Occurrence) => void
  onMoveEvent: (eventId: string, fromDate: string, toDate: string) => void
}

const MAX_CHIPS = 3

function MonthView({
  year,
  month,
  occurrencesByDay,
  onNewEvent,
  onEditEvent,
  onMoveEvent,
}: MonthViewProps) {
  const days = monthGrid(year, month)

  const handleDrop = (targetDate: string) => (event: React.DragEvent) => {
    event.preventDefault()
    const raw = event.dataTransfer.getData('text/plain')
    if (!raw) return
    try {
      const { id, date } = JSON.parse(raw) as { id: string; date: string }
      onMoveEvent(id, date, targetDate)
    } catch {
      // malformed payload
    }
  }

  return (
    <div className="month-view">
      <div className="month-view__weekdays">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="month-view__weekday">
            {label}
          </div>
        ))}
      </div>

      <div className="month-view__grid">
        {days.map((date) => {
          const dayEvents = sortOccurrences(occurrencesByDay.get(date) ?? [])
          const overflow = dayEvents.length - MAX_CHIPS
          const inMonth = isSameMonth(date, year, month)
          return (
            <div
              key={date}
              className={`month-view__cell${!inMonth ? ' month-view__cell--dim' : ''}`}
              onDragOver={(event) => event.preventDefault()}
              onDrop={handleDrop(date)}
            >
              <button
                type="button"
                className={`month-view__day${isToday(date) ? ' month-view__day--today' : ''}`}
                onClick={() => onNewEvent(date)}
              >
                {Number(date.slice(8))}
              </button>
              <div className="month-view__events">
                {dayEvents.slice(0, MAX_CHIPS).map((occurrence) => (
                  <EventChip
                    key={`${occurrence.event.id}-${occurrence.date}`}
                    occurrence={occurrence}
                    draggable
                    onClick={() => onEditEvent(occurrence)}
                    onDragStart={(e) => {
                      e.stopPropagation()
                      e.dataTransfer.setData(
                        'text/plain',
                        JSON.stringify({ id: occurrence.event.id, date }),
                      )
                      e.dataTransfer.effectAllowed = 'move'
                    }}
                  />
                ))}
                {overflow > 0 && (
                  <span className="month-view__more">
                    +{overflow} more
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default MonthView
