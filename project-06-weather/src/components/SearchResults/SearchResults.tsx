import type { AsyncStatus, City } from '../../types'
import './SearchResults.css'

export interface SearchResultsProps {
  cities: City[]
  status: AsyncStatus
  onSelect: (city: City) => void
}

function SearchResults({ cities, status, onSelect }: SearchResultsProps) {
  if (status === 'idle') return null
  if (status === 'loading') {
    return <p className="search-results__message">Searching…</p>
  }
  if (status === 'error') {
    return <p className="search-results__message">Search failed. Please try again.</p>
  }
  if (cities.length === 0) {
    return <p className="search-results__message">No cities found.</p>
  }

  return (
    <ul className="search-results">
      {cities.map((city) => (
        <li key={`${city.latitude},${city.longitude}`}>
          <button
            type="button"
            className="search-results__button"
            onClick={() => onSelect(city)}
          >
            <span className="search-results__name">{city.name}</span>
            <span className="search-results__region">
              {[city.admin1, city.country].filter(Boolean).join(', ')}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

export default SearchResults
