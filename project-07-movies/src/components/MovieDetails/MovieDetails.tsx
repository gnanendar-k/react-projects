import type { Movie } from '../../types'
import { formatCurrency } from '../../utils/format'
import './movie-details.css'

interface MovieDetailsProps {
  movie: Movie
  isFavorite: boolean
  onBack: () => void
  onToggleFavorite: (trackId: number) => void
}

function MovieDetails({ movie, isFavorite, onBack, onToggleFavorite }: MovieDetailsProps) {
  return (
    <section className="movie-details" aria-label={`Details for ${movie.title}`}>
      <button type="button" className="movie-details__back" onClick={onBack}>
        ← Back to results
      </button>

      <div className="movie-details__body">
        {movie.artwork ? (
          <img className="movie-details__art" src={movie.artwork} alt={`${movie.title} artwork`} />
        ) : (
          <span className="movie-details__art movie-details__art--missing" aria-hidden="true" />
        )}

        <div className="movie-details__info">
          <h2 className="movie-details__title">{movie.title}</h2>
          <p className="movie-details__meta">
            {movie.year}
            {movie.genre ? ` · ${movie.genre}` : ''}
            {movie.country ? ` · ${movie.country}` : ''}
          </p>

          <p className="movie-details__description">{movie.description}</p>

          <div className="movie-details__actions">
            {movie.price !== null ? (
              <span className="movie-details__price">
                {formatCurrency(movie.price, movie.currency)}
              </span>
            ) : (
              <span className="movie-details__price">Rent not available</span>
            )}

            {movie.previewUrl && (
              <a
                className="movie-details__preview"
                href={movie.previewUrl}
                target="_blank"
                rel="noreferrer"
              >
                Watch trailer
              </a>
            )}

            <button
              type="button"
              className={`movie-details__favorite${
                isFavorite ? ' movie-details__favorite--active' : ''
              }`}
              aria-pressed={isFavorite}
              onClick={() => onToggleFavorite(movie.trackId)}
            >
              {isFavorite ? '♥ In favorites' : '♡ Add to favorites'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default MovieDetails
