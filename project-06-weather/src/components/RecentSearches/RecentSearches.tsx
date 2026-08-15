import type { Location } from '../../types'
import './RecentSearches.css'

export interface RecentSearchesProps {
  locations: Location[]
  onSelect: (location: Location) => void
}

function RecentSearches({ locations, onSelect }: RecentSearchesProps) {
  if (locations.length === 0) return null

  return (
    <section className="recent" aria-labelledby="recent-title">
      <h2 id="recent-title" className="recent__title">
        Recent searches
      </h2>
      <ul className="recent__list">
        {locations.map((location) => (
          <li key={`${location.latitude},${location.longitude}`}>
            <button
              type="button"
              className="recent__button"
              onClick={() => onSelect(location)}
            >
              {location.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default RecentSearches
