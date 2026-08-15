import type { Occurrence } from '../../types'
import { formatLongDate, sortOccurrences } from '../../utils/calendar'
import './agenda-view.css'

interface AgendaViewProps {
  occurrences: Occurrence[]
  onEditEvent: (occurrence: Occurrence) => void
}

function AgendaView({ occurrences, onEditEvent }: AgendaViewProps) {
  const sorted = sortOccurrences(occurrences)
  const groups: Array<{ date: string; items: Occurrence[] }> = []

  for (const item of sorted) {
    const last = groups[groups.length - 1]
    if (last && last.date === item.date) {
      last.items.push(item)
    } else {
      groups.push({ date: item.date, items: [item] })
    }
  }

  if (groups.length === 0) {
    return <p className="agenda-view__empty">No events in this month.</p>
  }

  return (
    <div className="agenda-view">
      {groups.map((group) => (
        <section key={group.date} className="agenda-view__day">
          <h3 className="agenda-view__heading">{formatLongDate(group.date)}</h3>
          <ul className="agenda-view__list">
            {group.items.map((item) => (
              <li key={`${item.event.id}-${item.date}`}>
                <button
                  type="button"
                  className="agenda-view__item"
                  onClick={() => onEditEvent(item)}
                  style={{ '--event-color': item.event.color } as React.CSSProperties}
                >
                  <span className="agenda-view__dot" />
                  <span className="agenda-view__meta">
                    {item.event.allDay ? 'All day' : `${item.event.start} – ${item.event.end}`}
                  </span>
                  <span className="agenda-view__title">{item.event.title}</span>
                  {item.event.recurring && (
                    <span className="agenda-view__recur">weekly</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export default AgendaView
