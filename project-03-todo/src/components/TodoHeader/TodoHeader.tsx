export interface TodoHeaderProps {
  activeCount: number
}

function TodoHeader({ activeCount }: TodoHeaderProps) {
  return (
    <header className="todo-header">
      <h1 className="todo-header__title">Todos</h1>
      <p className="todo-header__subtitle">
        {activeCount === 0
          ? 'All done. Nice work.'
          : `${activeCount} task${activeCount === 1 ? '' : 's'} remaining`}
      </p>
    </header>
  )
}

export default TodoHeader
