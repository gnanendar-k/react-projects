import { countTasks } from '../../utils/board'
import type { BoardState } from '../../types'
import './board-header.css'

interface BoardHeaderProps {
  board: BoardState
  search: string
  onSearchChange: (value: string) => void
  onAdd: () => void
}

function BoardHeader({ board, search, onSearchChange, onAdd }: BoardHeaderProps) {
  return (
    <header className="board-header">
      <span className="board-header__brand">Kanban</span>
      <span className="board-header__count">
        {countTasks(board)} task{countTasks(board) === 1 ? '' : 's'}
      </span>
      <input
        className="board-header__search"
        type="search"
        value={search}
        placeholder="Search tasks…"
        onChange={(event) => onSearchChange(event.target.value)}
      />
      <button type="button" className="board-header__add" onClick={onAdd}>
        + New task
      </button>
    </header>
  )
}

export default BoardHeader
