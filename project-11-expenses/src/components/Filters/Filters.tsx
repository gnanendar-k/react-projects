import { CATEGORIES } from '../../data/categories'
import { monthLabel } from '../../utils/date'
import type { CategoryId, MonthKey } from '../../types'
import './filters.css'

interface FiltersProps {
  search: string
  onSearchChange: (value: string) => void
  category: CategoryId | ''
  onCategoryChange: (value: CategoryId | '') => void
  month: MonthKey | ''
  onMonthChange: (value: MonthKey | '') => void
  months: MonthKey[]
  onClear: () => void
}

function Filters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  month,
  onMonthChange,
  months,
  onClear,
}: FiltersProps) {
  const active = search !== '' || category !== '' || month !== ''

  return (
    <div className="filters">
      <input
        className="filters__search"
        type="search"
        value={search}
        placeholder="Search expenses…"
        onChange={(event) => onSearchChange(event.target.value)}
      />

      <label className="filters__label">
        <span className="sr-only">Category</span>
        <select
          className="filters__select"
          value={category}
          onChange={(event) => onCategoryChange(event.target.value as CategoryId | '')}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </label>

      <label className="filters__label">
        <span className="sr-only">Month</span>
        <select
          className="filters__select"
          value={month}
          onChange={(event) => onMonthChange(event.target.value as MonthKey | '')}
        >
          <option value="">All time</option>
          {months.map((key) => (
            <option key={key} value={key}>
              {monthLabel(key)}
            </option>
          ))}
        </select>
      </label>

      {active && (
        <button type="button" className="filters__clear" onClick={onClear}>
          Clear filters
        </button>
      )}
    </div>
  )
}

export default Filters
