import { CATEGORIES } from '../../data/seed'
import type { RecipeFilters, SortId } from '../../types'
import './filters.css'

interface FiltersProps {
  filters: RecipeFilters
  onChange: (filters: RecipeFilters) => void
  onNewRecipe: () => void
}

function Filters({ filters, onChange, onNewRecipe }: FiltersProps) {
  return (
    <aside className="filters">
      <button type="button" className="filters__new" onClick={onNewRecipe}>
        + New recipe
      </button>

      <label className="filters__search-label" htmlFor="recipe-search">
        Search
      </label>
      <input
        id="recipe-search"
        className="filters__search"
        type="search"
        value={filters.search}
        placeholder="Name or ingredient…"
        onChange={(event) => onChange({ ...filters, search: event.target.value })}
      />

      <span className="filters__heading">Category</span>
      <div className="filters__categories">
        <button
          type="button"
          className={`filters__category${filters.category === 'all' ? ' filters__category--active' : ''}`}
          onClick={() => onChange({ ...filters, category: 'all' })}
        >
          All
        </button>
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            className={`filters__category${filters.category === category.id ? ' filters__category--active' : ''}`}
            onClick={() => onChange({ ...filters, category: category.id })}
          >
            {category.label}
          </button>
        ))}
      </div>

      <span className="filters__heading">Sort</span>
      <select
        className="filters__sort"
        value={filters.sort}
        aria-label="Sort recipes"
        onChange={(event) => onChange({ ...filters, sort: event.target.value as SortId })}
      >
        <option value="newest">Newest</option>
        <option value="name">Name A–Z</option>
        <option value="quickest">Quickest</option>
      </select>
    </aside>
  )
}

export default Filters
