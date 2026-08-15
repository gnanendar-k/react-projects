import type { FocusLog } from '../../types'
import { formatShort } from '../../utils/dates'
import { bestDay, focusStreak, formatDuration, totalFocusMinutes, totalPomodoros } from '../../utils/pomodoro'
import './StatsPanel.css'

interface StatsPanelProps {
  log: FocusLog
  today: string
}

export function StatsPanel({ log, today }: StatsPanelProps) {
  const best = bestDay(log)
  return (
    <section className="stats">
      <div className="stat">
        <span className="stat__value">{formatDuration(totalFocusMinutes(log))}</span>
        <span className="stat__label">Total focus</span>
      </div>
      <div className="stat">
        <span className="stat__value">{totalPomodoros(log)}</span>
        <span className="stat__label">Pomodoros</span>
      </div>
      <div className="stat">
        <span className="stat__value">{focusStreak(log, today)}</span>
        <span className="stat__label">Day streak</span>
      </div>
      <div className="stat">
        <span className="stat__value">{best ? formatShort(best.date) : '—'}</span>
        <span className="stat__label">Best day</span>
      </div>
    </section>
  )
}
