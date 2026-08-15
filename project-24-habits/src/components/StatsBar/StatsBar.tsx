import type { SummaryStats } from '../../utils/habits'
import './stats-bar.css'

interface StatsBarProps {
  stats: SummaryStats
}

function StatsBar({ stats }: StatsBarProps) {
  return (
    <div className="stats-bar">
      <span className="stats-bar__item">
        <strong>{stats.habitCount}</strong> habits tracked
      </span>
      <span className="stats-bar__item">
        <strong>{stats.completedToday}</strong> done today
      </span>
      <span className="stats-bar__item">
        <strong>{stats.topStreak}</strong> top streak
      </span>
    </div>
  )
}

export default StatsBar
