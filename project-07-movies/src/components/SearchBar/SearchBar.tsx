import './search-bar.css'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
}

function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <label className="search-bar">
      <span className="search-bar__icon" aria-hidden="true">
        &#128269;
      </span>
      <input
        className="search-bar__input"
        type="search"
        placeholder="Search movies…"
        value={value}
        autoFocus
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}

export default SearchBar
