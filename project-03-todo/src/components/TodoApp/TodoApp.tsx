import { useMemo, useState } from 'react'
import type { Todo, TodoFilter, TodoInput } from '../../types'
import { useLocalStorageState } from '../../hooks/useLocalStorageState'
import TodoHeader from '../TodoHeader/TodoHeader'
import TodoForm from '../TodoForm/TodoForm'
import TodoFilters from '../TodoFilters/TodoFilters'
import TodoList from '../TodoList/TodoList'
import TodoFooter from '../TodoFooter/TodoFooter'
import './todo-app.css'

function seedTodos(): Todo[] {
  const now = Date.now()
  return [
    {
      id: crypto.randomUUID(),
      text: 'Build the Todo app',
      completed: false,
      priority: 'high',
      dueDate: todayISO(),
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      text: 'Review the staff-engineer questions',
      completed: true,
      priority: 'medium',
      dueDate: null,
      createdAt: now + 1,
    },
    {
      id: crypto.randomUUID(),
      text: 'Move on to the Expense Tracker',
      completed: false,
      priority: 'low',
      dueDate: null,
      createdAt: now + 2,
    },
  ]
}

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function TodoApp() {
  const [todos, setTodos] = useLocalStorageState<Todo[]>('todos', seedTodos)
  const [filter, setFilter] = useState<TodoFilter>('all')
  const [search, setSearch] = useState('')

  const visibleTodos = useMemo(() => {
    const query = search.trim().toLowerCase()
    return todos.filter((todo) => {
      const matchesFilter =
        filter === 'all' ? true : filter === 'active' ? !todo.completed : todo.completed
      const matchesSearch = query === '' || todo.text.toLowerCase().includes(query)
      return matchesFilter && matchesSearch
    })
  }, [todos, filter, search])

  const totalCount = todos.length
  const activeCount = todos.filter((todo) => !todo.completed).length
  const completedCount = totalCount - activeCount

  function addTodo(input: TodoInput) {
    const todo: Todo = {
      ...input,
      id: crypto.randomUUID(),
      completed: false,
      createdAt: Date.now(),
    }
    setTodos((current) => [...current, todo])
  }

  function toggleTodo(id: string) {
    setTodos((current) =>
      current.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    )
  }

  function editTodo(id: string, text: string) {
    setTodos((current) =>
      current.map((todo) => (todo.id === id ? { ...todo, text } : todo)),
    )
  }

  function deleteTodo(id: string) {
    setTodos((current) => current.filter((todo) => todo.id !== id))
  }

  function clearCompleted() {
    setTodos((current) => current.filter((todo) => !todo.completed))
  }

  return (
    <div className="todo-app">
      <TodoHeader activeCount={activeCount} />
      <TodoForm onAdd={addTodo} />
      <TodoFilters
        filter={filter}
        onFilterChange={setFilter}
        search={search}
        onSearchChange={setSearch}
      />
      <TodoList
        todos={visibleTodos}
        hasAnyTodos={totalCount > 0}
        onToggle={toggleTodo}
        onEdit={editTodo}
        onDelete={deleteTodo}
      />
      <TodoFooter
        totalCount={totalCount}
        activeCount={activeCount}
        completedCount={completedCount}
        onClearCompleted={clearCompleted}
      />
    </div>
  )
}

export default TodoApp
