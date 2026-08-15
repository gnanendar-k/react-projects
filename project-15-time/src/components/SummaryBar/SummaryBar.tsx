import { formatDuration } from '../../utils/time'
import type { DayTotal } from '../../utils/time'
import './summary-bar.css'

interface SummaryBarProps {
  todaySeconds: number
  weekSeconds: number
  days: DayTotal[]
}

function SummaryBar({ todaySeconds, weekSeconds, days }: SummaryBarProps) {
  const max = Math.max(...days.map((day) => day.seconds), 1)

  return (
    <section className="summary-bar">
      <div className="summary-bar__totals">
        <div className="summary-bar__total">
          <span className="summary-bar__label">Today</span>
          <span className="summary-bar__value">{formatDuration(todaySeconds)}</span>
        </div>
        <div className="summary-bar__total">
          <span className="summary-bar__label">This week</span>
          <span className="summary-bar__value">{formatDuration(weekSeconds)}</span>
        </div>
      </div>

      <div className="summary-bar__chart" aria-label="Hours per day this week">
        {days.map((day) => (
          <div key={day.label} className="summary-bar__day">
            <div className="summary-bar__bar-track">
              <div
                className={`summary-bar__bar${day.isToday ? ' summary-bar__bar--today' : ''}`}
                style={{ height: `${Math.max((day.seconds / max) * 100, day.seconds > 0 ? 4 : 1)}%` }}
                title={`${day.label}: ${formatDuration(day.seconds)}`}
              />
            </div>
            <span className={`summary-bar__day-label${day.isToday ? ' summary-bar__day-label--today' : ''}`}>
              {day.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default SummaryBar
