import { useState } from 'react'
import type { FormEvent } from 'react'
import './SearchBar.css'

export interface SearchBarProps {
  onSearch: (query: string) => void
  onLocate: () => void
  locating: boolean
}

function SearchBar({ onSearch, onLocate, locating }: SearchBarProps) {
  const [query, setQuery] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = query.trim()
    if (trimmed.length === 0) return
    onSearch(trimmed)
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        className="search-bar__input"
        type="search"
        placeholder="Search for a city…"
        aria-label="Search for a city"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <button type="submit" className="search-bar__submit">
        Search
      </button>
      <button
        type="button"
        className="search-bar__locate"
        onClick={onLocate}
        disabled={locating}
      >
        {locating ? 'Locating…' : 'Use my location'}
      </button>
    </form>
  )
}

export default SearchBar
