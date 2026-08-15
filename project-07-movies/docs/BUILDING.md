# Building Movie Search — from basics to advanced

This project is a step on a beginner → advanced React roadmap. It starts from a Vite + React + TypeScript scaffold and grows into an app that fetches from a real API, debounces typing, keeps UI state in the URL, persists favorites to `localStorage`, and cancels stale network requests. Sections go from component basics to state, async/custom hooks, and architecture.

## 1. Basics — the foundation

### Entry point

`src/main.tsx` attaches React to the `#root` div from `index.html`, inside `StrictMode` (which double-invokes effects in dev to surface bugs):

```tsx
// src/main.tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

`src/App.tsx` is deliberately tiny — the whole app lives one level down: `return <MovieSearchApp />`.

### Components are functions that take props

Leaf components are presentational: props in, markup out. `SearchBar` (`src/components/SearchBar/SearchBar.tsx`) is a controlled input — the parent owns `value`, and each keystroke calls `onChange(event.target.value)` upward. Data flows down via props, events flow up via callbacks; `MovieCard`, `MovieList`, `Toolbar`, `Pagination`, and `MovieSkeleton` all follow the same shape.

### Shared types

`src/types.ts` defines the domain model: a `Movie` interface (id, title, year, genre, artwork, description, price in cents, currency, country, preview URL) and `AsyncStatus` — a union of `'idle' | 'loading' | 'success' | 'error'` that drives the rendering shown in section 2. `formatCurrency` in `src/utils/format.ts` divides cents by 100 and formats with locale options.

## 2. State and interaction

### One component owns the state

`MovieSearchApp` (`src/components/MovieSearchApp/MovieSearchApp.tsx`) is the only place holding app-level state. It wires four custom hooks:

```tsx
// src/components/MovieSearchApp/MovieSearchApp.tsx
const { params, setParam, clearParam } = useUrlParams()
const [favorites, setFavorites] = useLocalStorageState<number[]>('favorites', [])
const [favoritesOnly, setFavoritesOnly] = useState(false)
const query = params.get('q') ?? ''
const debouncedQuery = useDebouncedValue(query, DEBOUNCE_MS)
const search = useMovieSearch(debouncedQuery)
```

`query` is not `useState` at all — it lives in the URL and is derived from `params` each render.

### Derived state with useMemo

Derived values are computed, not stored. Favorite ids become a `Set` for fast lookups, results are filtered to favorites-only, then sliced into pages (`PAGE_SIZE = 8`, page read from the URL and clamped to `pageCount`):

```tsx
// src/components/MovieSearchApp/MovieSearchApp.tsx
const allMovies = useMemo(() => search.data ?? [], [search.data])
const favoriteSet = useMemo(() => new Set(favorites), [favorites])
const visibleMovies = useMemo(
  () =>
    favoritesOnly ? allMovies.filter((movie) => favoriteSet.has(movie.trackId)) : allMovies,
  [allMovies, favoritesOnly, favoriteSet],
)
const pageCount = Math.max(1, Math.ceil(visibleMovies.length / PAGE_SIZE))
```

### Conditional rendering from a status union

Rendering branches on the `status` field from `useMovieSearch`, not on boolean flags: `idle` shows a hint, `loading` renders `<MovieSkeleton count={PAGE_SIZE} />`, `error` shows the message plus a Retry button wired to `search.reload` inside a `role="alert"` div, and `success` renders `<MovieList ... />` with `<Pagination ... />` when `pageCount > 1`. Handlers are small and composed from the hooks: selecting a movie writes its id to the URL (`setParam('movie', String(movie.trackId))`), toggling a favorite updates the array immutably (`setFavorites((current) => current.includes(trackId) ? current.filter(...) : [...current, trackId])`).

## 3. Deeper patterns

### Async fetching with an isolated service layer

All network code lives in `src/services/movieApi.ts`, separate from the UI. It hits the real iTunes Search API (`https://itunes.apple.com/search`), requests up to 200 results, then filters the mixed-media response to feature films, deduping by `trackId`:

```ts
// src/services/movieApi.ts
const SEARCH_URL = 'https://itunes.apple.com/search'

export async function searchMovies(query: string, signal?: AbortSignal): Promise<Movie[]> {
  const params = new URLSearchParams({ term: query, limit: '200' })
  const response = await fetch(`${SEARCH_URL}?${params}`, { signal })
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }
  const data = (await response.json()) as iTunesResponse
  const seen = new Set<number>()
  const movies: Movie[] = []
  for (const item of data.results ?? []) {
    if (item.kind !== 'feature-movie') continue
    if (seen.has(item.trackId)) continue
    seen.add(item.trackId)
    movies.push(mapMovie(item))
  }
  return movies
}
```

The optional `signal` is threaded to `fetch` so the caller can cancel. `mapMovie` adapts the loose iTunes shape (fields like `trackName` may be missing) into the typed `Movie`; `hiResArtwork` swaps the `100x100bb` thumbnail for `600x600bb`.

### A server-state hook: cache, abort, retry

`useMovieSearch` (`src/hooks/useMovieSearch.ts`) wraps the fetch in the `AsyncStatus` machine with three extras: a module-level cache so repeat queries skip the network; an `AbortController` aborted in effect cleanup so a stale response cannot race a newer query; and a `reload` counter powering the Retry button:

```ts
// src/hooks/useMovieSearch.ts
const cache = new Map<string, Movie[]>()

export function useMovieSearch(query: string) {
  const [state, setState] = useState<SearchState>({ status: 'idle', data: null, error: null })
  const [reloadKey, setReloadKey] = useState(0)
  const reload = useCallback(() => setReloadKey((key) => key + 1), [])
  useEffect(() => {
    const key = query.trim().toLowerCase()
    if (key === '') { ...; return }
    const cached = cache.get(key)
    if (cached) { ...; return }
    const controller = new AbortController()
    let active = true
    setState({ status: 'loading', data: null, error: null })
    searchMovies(key, controller.signal)
      .then((movies) => { ... })
      .catch((error: unknown) => { ... })
    return () => {
      active = false
      controller.abort()
    }
  }, [query, reloadKey])
  return { ...state, reload }
}
```

The `active` flag plus `isAbortError` (in `src/utils/format.ts`) are two layers of protection: aborted requests are ignored, only genuine failures reach the error state.

### Debouncing

`useDebouncedValue` (`src/hooks/useDebouncedValue.ts`) stops the API from being called on every keystroke: the effect sets a timer and its cleanup clears it if the input changes first. `MovieSearchApp` passes `DEBOUNCE_MS = 350`, keeping the raw `query` (input value) separate from the `debouncedQuery` that triggers the fetch:

```ts
// src/hooks/useDebouncedValue.ts
export function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(id)
  }, [value, delay])
  return debounced
}
```

### localStorage-backed state

`useLocalStorageState` (`src/hooks/useLocalStorageState.ts`) is `useState` with persistence: it initializes lazily from `localStorage`, falls back to the initial value if stored data is corrupt, and writes through on change, all wrapped in `try/catch` so unavailable storage fails silently. Favorites are an array of `trackId`s under the `'favorites'` key.

### The URL as state

`useUrlParams` (`src/hooks/useUrlParams.ts`) is the most advanced hook: the query string (`?q=&page=&movie=`) is the source of truth. It mirrors `window.location.search`, follows back/forward navigation via `popstate`, and writes updates through the History API:

```ts
// src/hooks/useUrlParams.ts
const updateParams = useCallback(
  (updater: (current: URLSearchParams) => URLSearchParams, replace = false) => {
    const next = updater(new URLSearchParams(paramsRef.current))
    ...
    if (replace) window.history.replaceState(null, '', url)
    else window.history.pushState(null, '', url)
    paramsRef.current = next
    setParams(next)
  },
  [],
)
```

`replace = true` is used for high-frequency changes like typing (`setParam('q', value, true)` in `handleQueryChange`), and history calls happen outside React's state updaters so StrictMode's double-invocation can't duplicate entries (per the file's comment).

## 4. Architecture and data flow

### Unidirectional data flow

State is created in exactly one place — `MovieSearchApp` — and passed down. `MovieList` receives movies, a favorites `Set`, callbacks, and flags, forwarding to each `MovieCard` with `key={movie.trackId}` (so React reconciles rows correctly).

### The full view switch

When a movie is selected (`selectedMovie` derived from the `movie` URL param), `MovieSearchApp` renders `MovieDetails`; otherwise the toolbar, status branches, and pagination. Because the view is URL-driven, `?q=batman&page=2&movie=12345` fully restores the screen and is shareable:

```tsx
// src/components/MovieSearchApp/MovieSearchApp.tsx
const selectedMovie =
  selectedId !== null ? (allMovies.find((movie) => movie.trackId === selectedId) ?? null) : null
...
{selectedMovie ? (
  <MovieDetails ... />
) : (
  <> toolbar, status branches, list, pagination </>
)}
```

### Styling

Plain CSS, one file per component (e.g. `SearchBar` imports `./search-bar.css`), BEM-style class names (`movie-card__favorite`, `movie-app__hint`). Global tokens live in `src/index.css` as CSS custom properties on `:root`, with a dark palette via `@media (prefers-color-scheme: dark)`.

### Component inventory

| Component | Responsibility |
| --- | --- |
| `MovieSearchApp` | Owns state, wires hooks, switches list/detail views |
| `SearchBar` | Controlled search input |
| `Toolbar` | Summary + favorites-only toggle (`aria-pressed`) |
| `MovieList` | Maps movies to cards; empty states |
| `MovieCard` | Artwork, title, meta, heart toggle |
| `MovieDetails` | Full detail: price (`formatCurrency`), trailer link |
| `Pagination` | Prev/Next with disabled edge states |
| `MovieSkeleton` | Loading placeholders (`role="status"`) |

## 5. Taking it further

Natural next steps that don't require rearchitecting:

- **Server-side pagination.** The API is queried with `limit: '200'` and paginated client-side; adding `offset`/`page` params in `services/movieApi.ts` would keep only the current page in memory.
- **A data-fetching library.** `useMovieSearch` hand-rolls caching, abort, and retry; TanStack Query (or similar) is a drop-in because the hook already exposes status/data/error/refetch.
- **Routing.** `useUrlParams` handles one URL; React Router would give nested routes for the detail view with the same `?q=`/`?page=` params.
- **Testing.** The repo has no tests. Pure pieces (`mapMovie`, `formatCurrency`, `isAbortError`) are easy unit-test targets; the hooks fit `react-testing-library` with mocked `fetch`.
- **Accessibility.** The app already uses `aria-pressed`, `role="alert"`, and `role="status"`. Next: focus management when the detail view opens, and a `<dialog>` confirm for a hypothetical "clear all favorites".
