import type { ExpenseCategory, SortBy, SortDir } from '../../types'
import { CATEGORIES } from '../../data/categories'
import './ExpenseFilters.css'

export interface ExpenseFiltersProps {
  month: string
  onMonthChange: (month: string) => void
  categoryFilter: ExpenseCategory | 'all'
  onCategoryChange: (category: ExpenseCategory | 'all') => void
  sortBy: SortBy
  onSortByChange: (sortBy: SortBy) => void
  sortDir: SortDir
  onToggleSortDir: () => void
}

function ExpenseFilters({
  month,
  onMonthChange,
  categoryFilter,
  onCategoryChange,
  sortBy,
  onSortByChange,
  sortDir,
  onToggleSortDir,
}: ExpenseFiltersProps) {
  return (
    <div className="expense-filters">
      <label className="expense-filters__field">
        <span className="expense-filters__label">Month</span>
        <input
          type="month"
          value={month}
          onChange={(event) => onMonthChange(event.target.value)}
        />
      </label>

      <label className="expense-filters__field">
        <span className="expense-filters__label">Category</span>
        <select
          value={categoryFilter}
          onChange={(event) =>
            onCategoryChange(event.target.value as ExpenseCategory | 'all')
          }
        >
          <option value="all">All</option>
          {CATEGORIES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="expense-filters__field">
        <span className="expense-filters__label">Sort by</span>
        <select
          value={sortBy}
          onChange={(event) => onSortByChange(event.target.value as SortBy)}
        >
          <option value="date">Date</option>
          <option value="amount">Amount</option>
          <option value="category">Category</option>
        </select>
      </label>

      <button
        type="button"
        className="expense-filters__dir"
        onClick={onToggleSortDir}
        aria-label={`Sort ${sortDir === 'asc' ? 'ascending' : 'descending'}`}
      >
        {sortDir === 'asc' ? 'Asc' : 'Desc'}
      </button>
    </div>
  )
}

export default ExpenseFilters
