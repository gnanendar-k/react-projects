import type { TodoFilter } from '../../types'
import './TodoFilters.css'

export interface TodoFiltersProps {
  filter: TodoFilter
  onFilterChange: (filter: TodoFilter) => void
  search: string
  onSearchChange: (search: string) => void
}

const FILTERS: { value: TodoFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
]

function TodoFilters({ filter, onFilterChange, search, onSearchChange }: TodoFiltersProps) {
  return (
    <div className="todo-filters">
      <div className="todo-filters__buttons">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`todo-filters__button${
              filter === option.value ? ' todo-filters__button--active' : ''
            }`}
            aria-pressed={filter === option.value}
            onClick={() => onFilterChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <input
        className="todo-filters__search"
        type="search"
        placeholder="Search todos"
        aria-label="Search todos"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />
    </div>
  )
}

export default TodoFilters
