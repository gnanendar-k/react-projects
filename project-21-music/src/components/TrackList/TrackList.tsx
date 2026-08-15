import type { Track } from '../../types'
import { formatDuration } from '../../utils/track'
import './track-list.css'

interface TrackListProps {
  tracks: Track[]
  query: string
  onQueryChange: (query: string) => void
  currentId: number | null
  isPlaying: boolean
  favorites: number[]
  onToggleFavorite: (id: number) => void
  onPlay: (track: Track) => void
}

function TrackList({
  tracks,
  query,
  onQueryChange,
  currentId,
  isPlaying,
  favorites,
  onToggleFavorite,
  onPlay,
}: TrackListProps) {
  return (
    <div className="track-list">
      <input
        type="search"
        className="track-list__search"
        placeholder="Search tracks, artists, albums..."
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />

      <div className="track-list__scroller">
        <table className="track-list__grid">
          <thead>
            <tr>
              <th className="track-list__col-index">#</th>
              <th>Title</th>
              <th>Artist</th>
              <th>Album</th>
              <th className="track-list__col-genre">Genre</th>
              <th className="track-list__col-time">Duration</th>
              <th className="track-list__col-star" aria-label="Favorite" />
            </tr>
          </thead>
          <tbody>
            {tracks.map((track, index) => {
              const isCurrent = track.id === currentId
              const isFavorite = favorites.includes(track.id)
              return (
                <tr
                  key={track.id}
                  className={`track-list__row${isCurrent ? ' track-list__row--current' : ''}`}
                  onClick={() => onPlay(track)}
                >
                  <td className="track-list__col-index">
                    {isCurrent && isPlaying ? (
                      <span className="track-list__eq" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                    ) : (
                      index + 1
                    )}
                  </td>
                  <td>
                    <div className="track-list__title-cell">
                      <span className="track-list__cover" style={{ background: track.cover }} />
                      <span className="track-list__title">{track.title}</span>
                    </div>
                  </td>
                  <td>{track.artist}</td>
                  <td className="track-list__muted">{track.album}</td>
                  <td className="track-list__col-genre">
                    <span className="track-list__genre">{track.genre}</span>
                  </td>
                  <td className="track-list__col-time">{formatDuration(track.duration)}</td>
                  <td className="track-list__col-star">
                    <button
                      type="button"
                      className={`track-list__star${isFavorite ? ' track-list__star--on' : ''}`}
                      aria-label={isFavorite ? `Unfavorite ${track.title}` : `Favorite ${track.title}`}
                      onClick={(event) => {
                        event.stopPropagation()
                        onToggleFavorite(track.id)
                      }}
                    >
                      ★
                    </button>
                  </td>
                </tr>
              )
            })}
            {tracks.length === 0 && (
              <tr>
                <td colSpan={7} className="track-list__empty">
                  No tracks match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default TrackList
