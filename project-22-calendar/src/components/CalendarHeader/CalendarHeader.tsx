import type { ViewMode } from '../../types'
import { monthLabel } from '../../utils/calendar'
import './calendar-header.css'

interface CalendarHeaderProps {
  year: number
  month: number
  viewMode: ViewMode
  onPrev: () => void
  onNext: () => void
  onToday: () => void
  onViewMode: (mode: ViewMode) => void
  onNewEvent: () => void
}

function CalendarHeader({
  year,
  month,
  viewMode,
  onPrev,
  onNext,
  onToday,
  onViewMode,
  onNewEvent,
}: CalendarHeaderProps) {
  return (
    <header className="calendar-header">
      <div className="calendar-header__nav">
        <h1 className="calendar-header__title">{monthLabel(year, month)}</h1>
        <button type="button" className="calendar-header__chevron" aria-label="Previous month" onClick={onPrev}>
          ‹
        </button>
        <button type="button" className="calendar-header__chevron" aria-label="Next month" onClick={onNext}>
          ›
        </button>
        <button type="button" className="calendar-header__today" onClick={onToday}>
          Today
        </button>
      </div>

      <div className="calendar-header__actions">
        <div className="calendar-header__toggle" role="group" aria-label="View">
          <button
            type="button"
            className={`calendar-header__mode${viewMode === 'month' ? ' calendar-header__mode--active' : ''}`}
            onClick={() => onViewMode('month')}
          >
            Month
          </button>
          <button
            type="button"
            className={`calendar-header__mode${viewMode === 'agenda' ? ' calendar-header__mode--active' : ''}`}
            onClick={() => onViewMode('agenda')}
          >
            Agenda
          </button>
        </div>
        <button type="button" className="calendar-header__new" onClick={onNewEvent}>
          + New event
        </button>
      </div>
    </header>
  )
}

export default CalendarHeader
