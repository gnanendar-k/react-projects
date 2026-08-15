import './search-bar.css'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
}

function SearchBar({ value, onChange, onSubmit }: SearchBarProps) {
  return (
    <form
      className="search-bar"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <input
        className="search-bar__input"
        type="search"
        value={value}
        placeholder="Enter a GitHub username…"
        aria-label="GitHub username"
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
      />
      <button type="submit" className="search-bar__button" disabled={value.trim() === ''}>
        Search
      </button>
    </form>
  )
}

export default SearchBar
