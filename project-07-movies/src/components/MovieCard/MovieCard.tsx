import type { Movie } from '../../types'
import './movie-card.css'

interface MovieCardProps {
  movie: Movie
  isFavorite: boolean
  onSelect: () => void
  onToggleFavorite: () => void
}

function MovieCard({ movie, isFavorite, onSelect, onToggleFavorite }: MovieCardProps) {
  return (
    <div className="movie-card">
      <button type="button" className="movie-card__main" onClick={onSelect}>
        {movie.artwork ? (
          <img className="movie-card__art" src={movie.artwork} alt="" loading="lazy" />
        ) : (
          <span className="movie-card__art movie-card__art--missing" aria-hidden="true" />
        )}
        <span className="movie-card__meta">
          <span className="movie-card__title">{movie.title}</span>
          <span className="movie-card__detail">
            {movie.year}
            {movie.genre ? ` · ${movie.genre}` : ''}
          </span>
        </span>
      </button>
      <button
        type="button"
        className={`movie-card__favorite${isFavorite ? ' movie-card__favorite--active' : ''}`}
        aria-label={isFavorite ? `Remove ${movie.title} from favorites` : `Add ${movie.title} to favorites`}
        aria-pressed={isFavorite}
        onClick={onToggleFavorite}
      >
        {isFavorite ? '♥' : '♡'}
      </button>
    </div>
  )
}

export default MovieCard
