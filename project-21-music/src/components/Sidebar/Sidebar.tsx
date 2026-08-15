import type { LibraryView } from '../../types'
import './sidebar.css'

interface SidebarProps {
  view: LibraryView
  trackCount: number
  favoriteCount: number
  genreCounts: Array<{ genre: string; count: number }>
  onSelectAll: () => void
  onSelectFavorites: () => void
  onSelectGenre: (genre: string) => void
}

function Sidebar({
  view,
  trackCount,
  favoriteCount,
  genreCounts,
  onSelectAll,
  onSelectFavorites,
  onSelectGenre,
}: SidebarProps) {
  const isActive = (active: boolean) => (active ? 'sidebar__item sidebar__item--active' : 'sidebar__item')

  return (
    <aside className="sidebar">
      <nav className="sidebar__nav" aria-label="Library">
        <button type="button" className={isActive(view.kind === 'all')} onClick={onSelectAll}>
          All Tracks
          <span className="sidebar__count">{trackCount}</span>
        </button>
        <button
          type="button"
          className={isActive(view.kind === 'favorites')}
          onClick={onSelectFavorites}
        >
          Favorites
          <span className="sidebar__count">{favoriteCount}</span>
        </button>
      </nav>

      <div className="sidebar__group">
        <h2 className="sidebar__heading">Genres</h2>
        <nav className="sidebar__nav" aria-label="Genres">
          {genreCounts.map(({ genre, count }) => (
            <button
              key={genre}
              type="button"
              className={isActive(view.kind === 'genre' && view.genre === genre)}
              onClick={() => onSelectGenre(genre)}
            >
              {genre}
              <span className="sidebar__count">{count}</span>
            </button>
          ))}
        </nav>
      </div>
    </aside>
  )
}

export default Sidebar
