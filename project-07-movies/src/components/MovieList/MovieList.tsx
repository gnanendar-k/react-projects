import type { Movie } from '../../types'
import MovieCard from '../MovieCard/MovieCard'
import './movie-list.css'

interface MovieListProps {
  movies: Movie[]
  favorites: Set<number>
  hasAnyResults: boolean
  favoritesOnly: boolean
  onSelect: (movie: Movie) => void
  onToggleFavorite: (trackId: number) => void
}

function MovieList({
  movies,
  favorites,
  hasAnyResults,
  favoritesOnly,
  onSelect,
  onToggleFavorite,
}: MovieListProps) {
  if (!hasAnyResults) {
    return <p className="movie-list__empty">No movies found. Try a different search.</p>
  }

  if (movies.length === 0) {
    return (
      <p className="movie-list__empty">
        {favoritesOnly
          ? 'No favorite movies yet. Tap the heart on a movie to save it.'
          : 'No movies on this page.'}
      </p>
    )
  }

  return (
    <ul className="movie-list">
      {movies.map((movie) => (
        <li key={movie.trackId}>
          <MovieCard
            movie={movie}
            isFavorite={favorites.has(movie.trackId)}
            onSelect={() => onSelect(movie)}
            onToggleFavorite={() => onToggleFavorite(movie.trackId)}
          />
        </li>
      ))}
    </ul>
  )
}

export default MovieList
