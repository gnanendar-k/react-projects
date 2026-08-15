import type { BoardStats } from '../../utils/board'
import './board-header.css'

interface BoardHeaderProps {
  stats: BoardStats
  query: string
  onQuery: (value: string) => void
  onNewTask: () => void
}

function BoardHeader({ stats, query, onQuery, onNewTask }: BoardHeaderProps) {
  const donePercent = stats.total === 0 ? 0 : Math.round((stats.done / stats.total) * 100)

  return (
    <div className="board-header">
      <div className="board-header__top">
        <div className="board-header__stats">
          <span className="board-header__stat">
            <strong>{stats.total}</strong> tasks
          </span>
          <span className="board-header__stat">
            <strong>{stats.inProgress}</strong> in progress
          </span>
          {stats.overdue > 0 && (
            <span className="board-header__stat board-header__stat--overdue">
              <strong>{stats.overdue}</strong> overdue
            </span>
          )}
          <span className="board-header__stat">
            <strong>{donePercent}%</strong> done
          </span>
        </div>

        <div className="board-header__actions">
          <input
            type="search"
            className="board-header__search"
            placeholder="Search tasks, labels…"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
          />
          <button type="button" className="board-header__new" onClick={onNewTask}>
            + New task
          </button>
        </div>
      </div>

      <div className="board-header__bar" aria-hidden>
        <div
          className="board-header__bar-fill"
          style={{ width: `${donePercent}%` }}
        />
      </div>
    </div>
  )
}

export default BoardHeader
