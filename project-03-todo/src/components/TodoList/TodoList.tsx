import type { Todo } from '../../types'
import TodoItem from '../TodoItem/TodoItem'
import './TodoList.css'

export interface TodoListProps {
  todos: Todo[]
  hasAnyTodos: boolean
  onToggle: (id: string) => void
  onEdit: (id: string, text: string) => void
  onDelete: (id: string) => void
}

function TodoList({ todos, hasAnyTodos, onToggle, onEdit, onDelete }: TodoListProps) {
  if (todos.length === 0) {
    return (
      <p className="todo-list__empty">
        {hasAnyTodos ? 'No todos match your filters.' : 'Add your first todo above.'}
      </p>
    )
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}

export default TodoList
