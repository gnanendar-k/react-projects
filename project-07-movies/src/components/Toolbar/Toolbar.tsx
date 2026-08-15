import './toolbar.css'

interface ToolbarProps {
  query: string
  resultCount: number
  favoritesOnly: boolean
  onToggleFavoritesOnly: () => void
}

function Toolbar({ query, resultCount, favoritesOnly, onToggleFavoritesOnly }: ToolbarProps) {
  const summary =
    query.trim() === ''
      ? 'Start searching to find movies'
      : `${resultCount} movie${resultCount === 1 ? '' : 's'} for “${query}”`

  return (
    <div className="toolbar">
      <p className="toolbar__summary">{summary}</p>
      <button
        type="button"
        className={`toolbar__toggle${favoritesOnly ? ' toolbar__toggle--active' : ''}`}
        aria-pressed={favoritesOnly}
        onClick={onToggleFavoritesOnly}
        disabled={resultCount === 0}
      >
        {favoritesOnly ? 'Showing favorites' : 'Favorites only'}
      </button>
    </div>
  )
}

export default Toolbar
