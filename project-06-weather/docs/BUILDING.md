# Building Weather Dashboard — from basics to advanced

A technical walkthrough of a small but complete React app, starting from the simplest building blocks and working up to custom hooks, network-state management, and request cancellation. Every claim below is backed by the actual code in this repository.

## 1. Basics — the foundation

### Project shell and entry point
This is a Vite + React + TypeScript project. `package.json` shows the real dependency list — only `react` and `react-dom` at runtime:
```json
"scripts": { "dev": "vite", "build": "tsc -b && vite build", "lint": "oxlint", "preview": "vite preview" },
"dependencies": { "react": "^19.2.8", "react-dom": "^19.2.8" }
```
The page title lives in `index.html` (`<title>Weather Dashboard</title>`), and the browser entry point is `src/main.tsx`, which uses the modern `createRoot` API:
```tsx
// src/main.tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```
`<StrictMode>` double-invokes renders and effects in development to help surface bugs early.

### A component is a function returning JSX
`src/App.tsx` is the simplest demonstration:
```tsx
// src/App.tsx
function App() {
  return (
    <main className="app">
      <WeatherApp />
    </main>
  )
}
```
`App` composes a single child component, `WeatherApp`, where the real UI lives.

### Presentational components with props
The leaf components receive data and callbacks through typed props and render nothing else. `Forecast` is a good example:
```tsx
// src/components/Forecast/Forecast.tsx
export interface ForecastProps {
  forecast: ForecastDay[]
}
function Forecast({ forecast }: ForecastProps) {
  return (
    <ul className="forecast__list">
      {forecast.map((day) => (
        <li key={day.date} className="forecast__row">...
```
Note the list-rendering pattern: `forecast.map(...)` with a stable `key` (`day.date`). The `ForecastProps` interface documents exactly what the component needs, and shared types live in `src/types.ts` (`ForecastDay`, `Weather`, `Location`, `City`, `AsyncStatus`).

### Pure helpers are extracted for reuse
`src/utils/weather.ts` keeps formatting logic out of the components:
```ts
// src/utils/weather.ts
export function weatherLabel(code: number): string {
  if (code === 0) return 'Clear'
  if (code <= 2) return 'Partly cloudy'
  ...
}
export function formatTemp(celsius: number): string {
  return `${Math.round(celsius)}°`
}
```
These are pure functions (same input, same output, no side effects), so they are trivial to test and are reused by both `CurrentWeather` and `Forecast`.

## 2. State and interaction

### Controlled inputs and form submission
`SearchBar` is a controlled input: React owns the value, and every keystroke calls `setQuery` via `onChange`.
```tsx
// src/components/SearchBar/SearchBar.tsx
const [query, setQuery] = useState('')
function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault()
  const trimmed = query.trim()
  if (trimmed.length === 0) return
  onSearch(trimmed)
}
```
The handler calls `preventDefault()` (so the page does not reload) and forwards only non-empty, trimmed queries through the `onSearch` prop — the standard "child reports an event up to the parent" pattern.

### Lifting state up
`WeatherApp` owns the selected location and passes callbacks down. Because `WeatherApp` needs the location for both the weather fetch and the recent-searches list, the state lives there, not in a child:
```tsx
// src/components/WeatherApp/WeatherApp.tsx
const [selectedLocation, setSelectedLocation] = useState<Location | null>(null)
const [recent, setRecent] = useLocalStorageState<Location[]>('recent-searches', [])
function selectLocation(location: Location) {
  setSelectedLocation(location)
  setLocateError(null)
  addRecent(location)
}
```

### Conditional rendering of UI states
The view is chosen by checking `weatherState.status` — plain conditional JSX, not a router:
```tsx
// src/components/WeatherApp/WeatherApp.tsx
{weatherState.status === 'loading' && (
  <div className="weather-app__loading" role="status">...Loading forecast…</div>
)}
{weatherState.status === 'error' && (
  <div className="weather-app__error-box" role="alert">...<button onClick={weatherState.reload}>Retry</button></div>
)}
```
The same pattern appears in `SearchResults` (`status === 'idle' | 'loading' | 'error'`, plus an empty-results check).

## 3. Deeper patterns — async, loading/error, cancellation

### The network layer is isolated
All fetching is contained in `src/services/weatherApi.ts`. Two Open-Meteo endpoints are used:
```ts
// src/services/weatherApi.ts
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
...
const params = new URLSearchParams({
  latitude: String(latitude),
  longitude: String(longitude),
  current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day',
  daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum',
  timezone: 'auto',
})
const data = await getJson<ForecastResponse>(`${FORECAST_URL}?${params}`, signal)
```
Responses are mapped from the raw API shape into the app's own `Weather` type — the rest of the app never sees the wire format.

### The `useWeather` server-state hook
`src/hooks/useWeather.ts` wraps the fetch in a `useEffect` keyed on the coordinates and exposes `{ status, data, error, reload }`. Note the `status` union, a `reloadKey` state to re-trigger the effect, and an `AbortController` for cleanup:
```ts
// src/hooks/useWeather.ts
const controller = new AbortController()
let active = true
setState({ status: 'loading', data: null, error: null })

fetchWeather(latitude, longitude, controller.signal)
  .then((data) => {
    if (active) setState({ status: 'success', data, error: null })
  })
  .catch((error: unknown) => {
    if (!active || isAbortError(error)) return
    setState({ status: 'error', data: null, error: ... })
  })
return () => {
  active = false
  controller.abort()
}
```
Why the `active` flag plus `controller.abort()`? If the location changes (or the component unmounts), the cleanup runs: the request is aborted and `active` is set to `false`, so a late `.then`/`.catch` cannot set state on an unmounted or stale component.

### Guarding against out-of-order responses
`src/hooks/useCitySearch.ts` solves the same race for search: each call aborts the previous request before starting a new one, so an older, slower response can never overwrite newer results.
```ts
// src/hooks/useCitySearch.ts
const search = useCallback((query: string) => {
  abortRef.current?.abort()
  const controller = new AbortController()
  abortRef.current = controller
  ...
}, [])
```
`isAbortError` (`src/utils/weather.ts`) filters out the expected `AbortError` DOMException so it is not treated as a real failure.
### Persisting state with a custom hook
`src/hooks/useLocalStorageState.ts` mirrors `useState` but syncs with `localStorage`. The initializer reads the stored value lazily, and an effect writes on every change. Both are wrapped in `try/catch` so a corrupted or unavailable store fails silently back to the default.
```ts
// src/hooks/useLocalStorageState.ts
const [value, setValue] = useState<T>(() => {
  try {
    const raw = localStorage.getItem(key)
    if (raw !== null) return JSON.parse(raw) as T
  } catch { /* fall through */ }
  ...
})
useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* fail silently */ } }, [key, value])
```
It is used in `WeatherApp` to persist the recent-searches list under `key = 'recent-searches'`, capped at `MAX_RECENT = 6`.

## 4. Architecture and data flow

### One-way data flow
All state lives in `WeatherApp` and flows down via props; children report events up through callbacks:
1. `SearchBar` calls `onSearch(query)` → `useCitySearch().search`.
2. `SearchResults` calls `onSelect(city)` → `handleSelectCity` converts a `City` into a `Location`.
3. `RecentSearches` calls `onSelect(location)` → `selectLocation`.
4. `selectLocation` sets `selectedLocation`, which `useWeather` reacts to.
5. `CurrentWeather` and `Forecast` receive `weatherState.data` and render.
The data types match the flow: `City` (search result, from `searchCities`) becomes a `Location` (selected, persists to storage) which `useWeather` turns into a `Weather` (current + forecast). See `src/types.ts` for these definitions.

### Separation of concerns
- `src/services/weatherApi.ts` — network I/O and API-shape mapping.
- `src/hooks/` — stateful/async logic (`useWeather`, `useCitySearch`, `useLocalStorageState`).
- `src/components/` — rendering, one folder per component with a co-located CSS file.
- `src/utils/weather.ts` — pure formatting helpers.
- `src/App.tsx` — composition root.
### Using the browser API directly
`WeatherApp.handleLocate` calls the Geolocation API without a library:
```tsx
// src/components/WeatherApp/WeatherApp.tsx
if (!('geolocation' in navigator)) {
  setLocateError('Geolocation is not supported by this browser.')
  return
}
setLocating(true)
navigator.geolocation.getCurrentPosition(
  (position) => { ... selectLocation(location) ... },
  () => { setLocateError('Could not determine your location.') ... },
)
```
There is no state-management library, router, or fetch client here — plain React hooks and the browser APIs are enough.

## 5. Taking it further

Ideas that follow directly from what this code already does (none are implemented here):
- **Loading/error state extraction.** The status-union pattern in `useWeather` and `useCitySearch` is identical; both could share a single generic `useAsync` hook.
- **Debounced search.** `useCitySearch` fires a request per submit. Debouncing keystrokes would trade some latency for fewer geocoding calls.
- **Testing.** The pure functions in `src/utils/weather.ts` are the natural first target for unit tests; the hooks could be tested with `@testing-library/react` (not currently a dependency).
- **Caching.** `useWeather` refetches on every location change; a small in-memory or `localStorage` cache keyed by coordinates would avoid redundant requests to the same city.
- **A11y polish.** The app already uses `role="status"`, `role="alert"`, `aria-label`, and `aria-labelledby`; an `aria-live` region for the current conditions would announce weather changes to screen readers.
