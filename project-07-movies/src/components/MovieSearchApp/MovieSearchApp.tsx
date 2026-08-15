import { useMemo, useState } from 'react'
import type { Movie } from '../../types'
import { useUrlParams } from '../../hooks/useUrlParams'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useMovieSearch } from '../../hooks/useMovieSearch'
import { useLocalStorageState } from '../../hooks/useLocalStorageState'
import SearchBar from '../SearchBar/SearchBar'
import Toolbar from '../Toolbar/Toolbar'
import MovieList from '../MovieList/MovieList'
import MovieSkeleton from '../MovieSkeleton/MovieSkeleton'
import Pagination from '../Pagination/Pagination'
import MovieDetails from '../MovieDetails/MovieDetails'
import './movie-search-app.css'

const PAGE_SIZE = 8
const DEBOUNCE_MS = 350

function MovieSearchApp() {
  const { params, setParam, clearParam } = useUrlParams()
  const [favorites, setFavorites] = useLocalStorageState<number[]>('favorites', [])
  const [favoritesOnly, setFavoritesOnly] = useState(false)

  const query = params.get('q') ?? ''
  const rawMovieParam = params.get('movie')
  const selectedId = rawMovieParam ? Number(rawMovieParam) : null

  const debouncedQuery = useDebouncedValue(query, DEBOUNCE_MS)
  const search = useMovieSearch(debouncedQuery)

  const allMovies = useMemo(() => search.data ?? [], [search.data])
  const favoriteSet = useMemo(() => new Set(favorites), [favorites])

  const visibleMovies = useMemo(
    () =>
      favoritesOnly ? allMovies.filter((movie) => favoriteSet.has(movie.trackId)) : allMovies,
    [allMovies, favoritesOnly, favoriteSet],
  )

  const pageCount = Math.max(1, Math.ceil(visibleMovies.length / PAGE_SIZE))
  const requestedPage = Math.max(1, Number(params.get('page') ?? '1') || 1)
  const page = Math.min(requestedPage, pageCount)
  const pageMovies = useMemo(
    () => visibleMovies.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [visibleMovies, page],
  )

  const selectedMovie =
    selectedId !== null ? (allMovies.find((movie) => movie.trackId === selectedId) ?? null) : null

  function handleQueryChange(value: string) {
    setParam('q', value, true)
    if (requestedPage !== 1) setParam('page', '1', true)
  }

  function handleSelectMovie(movie: Movie) {
    setParam('movie', String(movie.trackId))
  }

  function handleBackToList() {
    clearParam('movie')
  }

  function toggleFavorite(trackId: number) {
    setFavorites((current) =>
      current.includes(trackId)
        ? current.filter((id) => id !== trackId)
        : [...current, trackId],
    )
  }

  return (
    <div className="movie-app">
      <header className="movie-app__header">
        <h1 className="movie-app__title">Movie Search</h1>
      </header>

      <SearchBar value={query} onChange={handleQueryChange} />

      {selectedMovie ? (
        <MovieDetails
          movie={selectedMovie}
          isFavorite={favoriteSet.has(selectedMovie.trackId)}
          onBack={handleBackToList}
          onToggleFavorite={toggleFavorite}
        />
      ) : (
        <>
          <Toolbar
            query={debouncedQuery}
            resultCount={allMovies.length}
            favoritesOnly={favoritesOnly}
            onToggleFavoritesOnly={() => setFavoritesOnly((value) => !value)}
          />

          {search.status === 'idle' && (
            <p className="movie-app__hint">
              Search for a movie above — try &quot;batman&quot; or &quot;marvel&quot;.
            </p>
          )}

          {search.status === 'loading' && <MovieSkeleton count={PAGE_SIZE} />}

          {search.status === 'error' && (
            <div className="movie-app__error" role="alert">
              <p>{search.error}</p>
              <button type="button" onClick={search.reload}>
                Retry
              </button>
            </div>
          )}

          {search.status === 'success' && (
            <>
              <MovieList
                movies={pageMovies}
                favorites={favoriteSet}
                hasAnyResults={allMovies.length > 0}
                favoritesOnly={favoritesOnly}
                onSelect={handleSelectMovie}
                onToggleFavorite={toggleFavorite}
              />
              {pageCount > 1 && (
                <Pagination
                  page={page}
                  pageCount={pageCount}
                  onPageChange={(next) => setParam('page', String(next))}
                />
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}

export default MovieSearchApp
