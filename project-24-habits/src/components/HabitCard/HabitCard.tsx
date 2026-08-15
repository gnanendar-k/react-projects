import type { Habit } from '../../types'
import { formatShort } from '../../utils/dates'
import './habit-card.css'

interface WeekCell {
  date: string
  done: boolean
}

interface HabitCardProps {
  habit: Habit
  week: WeekCell[]
  completedToday: boolean
  currentStreak: number
  longest: number
  total: number
  rate: number
  onToggle: () => void
  onEdit: () => void
}

function HabitCard({
  habit,
  week,
  completedToday,
  currentStreak,
  longest,
  total,
  rate,
  onToggle,
  onEdit,
}: HabitCardProps) {
  const ratePercent = Math.round(rate * 100)

  return (
    <article className="habit-card" style={{ '--habit-color': habit.color } as React.CSSProperties}>
      <header className="habit-card__header">
        <span className="habit-card__dot" />
        <h3 className="habit-card__name">{habit.name}</h3>
        <span className="habit-card__streak">
          {currentStreak > 0 ? `${currentStreak}-day streak` : 'No current streak'}
        </span>
        <button type="button" className="habit-card__edit" aria-label={`Edit ${habit.name}`} onClick={onEdit}>
          ✎
        </button>
      </header>

      <div className="habit-card__week" role="img" aria-label="Last 7 days">
        {week.map((cell) => (
          <span
            key={cell.date}
            className={`habit-card__day${cell.done ? ' habit-card__day--done' : ''}`}
            title={`${formatShort(cell.date)} — ${cell.done ? 'done' : 'not done'}`}
          />
        ))}
      </div>

      <div className="habit-card__stats">
        <div className="habit-card__stat">
          <span className="habit-card__stat-value">{longest}</span>
          <span className="habit-card__stat-label">longest</span>
        </div>
        <div className="habit-card__stat">
          <span className="habit-card__stat-value">{total}</span>
          <span className="habit-card__stat-label">total</span>
        </div>
        <div className="habit-card__stat">
          <span className="habit-card__stat-value">{ratePercent}%</span>
          <span className="habit-card__stat-label">30-day</span>
        </div>
      </div>

      <button
        type="button"
        className={`habit-card__toggle${completedToday ? ' habit-card__toggle--done' : ''}`}
        onClick={onToggle}
      >
        {completedToday ? '✓ Done today' : 'Mark done today'}
      </button>
    </article>
  )
}

export default HabitCard
