import { COLUMNS, tagById } from '../../data/board'
import BoardColumn from '../BoardColumn/BoardColumn'
import type { DropTarget, Task } from '../../types'
import type { ColumnId } from '../../types'
import './board.css'

interface BoardProps {
  board: Record<ColumnId, Task[]>
  query: string
  isFiltering: boolean
  dragActive: boolean
  dropTarget: DropTarget | null
  onDragOverColumn: (columnId: ColumnId) => void
  onDrop: (columnId: ColumnId) => void
  onDragOverCard: (columnId: ColumnId, taskId: string) => void
  onDragStart: (taskId: string) => void
  onDragEnd: () => void
  onEdit: (task: Task) => void
  onMove: (taskId: string, delta: -1 | 1) => void
  onAdd: (columnId: ColumnId) => void
}

function matchesQuery(task: Task, query: string): boolean {
  return (
    task.title.toLowerCase().includes(query) ||
    task.description.toLowerCase().includes(query) ||
    tagById(task.tag).label.toLowerCase().includes(query)
  )
}

function Board({
  board,
  query,
  isFiltering,
  dragActive,
  dropTarget,
  onDragOverColumn,
  onDrop,
  onDragOverCard,
  onDragStart,
  onDragEnd,
  onEdit,
  onMove,
  onAdd,
}: BoardProps) {
  return (
    <div className="board">
      <div className="board__columns">
        {COLUMNS.map((column) => (
          <BoardColumn
            key={column.id}
            column={column}
            tasks={isFiltering ? board[column.id].filter((task) => matchesQuery(task, query)) : board[column.id]}
            dragActive={dragActive}
            dropTarget={dropTarget}
            onDragOverColumn={onDragOverColumn}
            onDrop={onDrop}
            onDragOverCard={onDragOverCard}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onEdit={onEdit}
            onMove={onMove}
            onAdd={onAdd}
          />
        ))}
      </div>
    </div>
  )
}

export default Board
