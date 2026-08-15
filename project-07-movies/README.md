# Movie Search

A React + TypeScript app that searches the iTunes Search API for feature films, lets you browse paginated results, save favorites, and open a detail view — with the query, page, and selected movie all synced to the URL.

## Features

- Debounced search against the iTunes Search API (`https://itunes.apple.com/search`, 350 ms delay)
- Loading skeletons while fetching, and an error state with a Retry button
- In-memory request cache so repeat queries skip the network
- Favorites toggled per movie and persisted to `localStorage`
- "Favorites only" filter applied on top of the search results
- Client-side pagination (8 movies per page)
- URL-driven state: `?q=`, `?page=`, `?movie=` with back/forward support via `popstate`
- Detail view showing year, genre, country, description, price, and a trailer link
- In-flight requests cancelled via `AbortController` on query change or unmount
- Accessibility details: `aria-pressed` toggles, `role="alert"` error box, `role="status"` skeleton
- Light/dark theming via CSS custom properties and `prefers-color-scheme`

## Run it

```
npm install
npm run dev
```

Other scripts (see `package.json`): `npm run build` (type-check + Vite build), `npm run preview`, `npm run lint` (oxlint).

## Key files

| Path | What it does |
| --- | --- |
| `src/main.tsx` | Entry point; mounts `<App />` in StrictMode |
| `src/App.tsx` | Renders the single top-level `MovieSearchApp` component |
| `src/components/MovieSearchApp/MovieSearchApp.tsx` | Top-level state orchestration: URL params, search, favorites, pagination |
| `src/services/movieApi.ts` | Fetches the iTunes API, maps raw results to `Movie`, filters to `feature-movie` kind |
| `src/hooks/useMovieSearch.ts` | Server-state hook: loading/success/error, cache, abort, retry |
| `src/hooks/useUrlParams.ts` | Treats the URL query string as state (`pushState`/`replaceState`/`popstate`) |
| `src/hooks/useDebouncedValue.ts` | Delays a value until it has been stable for N ms |
| `src/hooks/useLocalStorageState.ts` | `useState` that reads/writes `localStorage` |
| `src/components/SearchBar` | Controlled search input |
| `src/components/Toolbar` | Result-count summary and favorites-only toggle |
| `src/components/MovieList` | Renders `MovieCard`s, handles empty states |
| `src/components/MovieCard` | Artwork, title, year/genre, heart toggle |
| `src/components/MovieDetails` | Full detail view with price and trailer link |
| `src/components/Pagination` | Prev/Next paging controls |
| `src/components/MovieSkeleton` | Placeholder cards shown while loading |
| `src/types.ts` | `Movie` and `AsyncStatus` types |
| `src/utils/format.ts` | `formatCurrency` and `isAbortError` helpers |

## Architecture

`MovieSearchApp` owns all app state and passes data down through small, presentational child components (SearchBar, Toolbar, MovieList, MovieDetails, Pagination). State is distributed across four custom hooks: URL params, debounce, server-state search, and localStorage-backed favorites. The iTunes fetch logic lives in `services/movieApi.ts`, isolated from the UI.

```
src/
  main.tsx            entry point
  App.tsx
  types.ts            Movie, AsyncStatus
  utils/format.ts
  services/movieApi.ts
  hooks/
    useUrlParams.ts
    useDebouncedValue.ts
    useMovieSearch.ts
    useLocalStorageState.ts
  components/
    MovieSearchApp/
    SearchBar/
    Toolbar/
    MovieList/
    MovieCard/
    MovieDetails/
    Pagination/
    MovieSkeleton/
```

## Docs

See `docs/BUILDING.md` for a basics-to-advanced walkthrough of how this app is built.
