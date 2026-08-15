export interface TodoFooterProps {
  totalCount: number
  activeCount: number
  completedCount: number
  onClearCompleted: () => void
}

function TodoFooter({
  totalCount,
  activeCount,
  completedCount,
  onClearCompleted,
}: TodoFooterProps) {
  if (totalCount === 0) return null

  return (
    <footer className="todo-footer">
      <span className="todo-footer__count">
        {activeCount} of {totalCount} remaining
      </span>
      {completedCount > 0 && (
        <button
          type="button"
          className="todo-footer__clear"
          onClick={onClearCompleted}
        >
          Clear completed ({completedCount})
        </button>
      )}
    </footer>
  )
}

export default TodoFooter
