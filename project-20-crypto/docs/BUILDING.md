# Building Crypto Tracker — from basics to advanced

This guide walks through how `project-20-crypto` is built, moving from React fundamentals to the more interesting patterns this codebase actually uses: custom hooks, async fetching with race protection, polling, localStorage persistence, and a dependency-free SVG chart.

Everything quoted below is real code from this repository, with its file path.

## 1. Basics — the foundation

### Entry point and strict mode

`index.html` is the Vite entry; it mounts the app at `<div id="root">` and loads `/src/main.tsx`:

```html
<div id="root"></div>
<script type="module" src="/src/main.tsx"></script>
```

`src/main.tsx:6` uses the React 19 `createRoot` API and wraps the app in `StrictMode`:

```tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

StrictMode double-invokes effects in development, which forces you to write effects that are safe to run twice — you will see the cleanup patterns in Section 3.

### Components and props

The app is a single `App` component that composes smaller components. Each component receives typed props and stays presentational. `src/components/Header/Header.tsx:13` shows the pattern — props are destructured with an explicit interface:

```tsx
interface HeaderProps {
  global: GlobalStats | null
  loading: boolean
  error: string | null
  lastUpdated: number | null
  onRefresh: () => void
}

function Header({ global, loading, error, lastUpdated, onRefresh }: HeaderProps) {
```

The header is pure display: it receives `global` stats plus status flags, and calls the `onRefresh` callback when the user clicks the Refresh button. It never fetches data itself.

### Shared types

`src/types.ts` defines the domain model shared across the app, e.g.:

```ts
export interface MarketAsset {
  id: string
  symbol: string
  name: string
  image: string
  price: number
  ...
}

export type RangeId = '1d' | '7d' | '30d' | '90d'
```

Defining these types once means the API layer, hooks, components, and utils all speak the same language, and TypeScript catches mismatches between them.

## 2. State and interaction

### useState for UI state

`App` holds the two pieces of UI state: which coin is selected, and which chart range is active. `src/App.tsx:16`:

```tsx
const [selectedId, setSelectedId] = useState<string | null>(null)
const [range, setRange] = useState<RangeId>('7d')
```

`selectedId` is `null` initially; an effect fills it once data arrives:

```tsx
useEffect(() => {
  if (selectedId === null && assets.length > 0) {
    setSelectedId(assets[0].id)
  }
}, [assets, selectedId])
```

### Local component state

`src/components/AssetTable/AssetTable.tsx:27` keeps search query and sort state local to the table:

```tsx
const [query, setQuery] = useState('')
const [sortKey, setSortKey] = useState<SortKey>('marketCap')
const [direction, setDirection] = useState<'asc' | 'desc'>('desc')

const filtered = filterAssets(assets, query)
const sorted = sortAssets(filtered, sortKey, direction)
```

Note the pattern: `setState` stores raw input, and the derived `filtered`/`sorted` arrays are recomputed on every render. This is idiomatic React — derive data during render instead of storing it in state. `toggleSort` flips direction when the same column is clicked again:

```tsx
const toggleSort = (key: SortKey) => {
  if (key === sortKey) {
    setDirection((prev) => (prev === 'desc' ? 'asc' : 'desc'))
  } else {
    setSortKey(key)
    setDirection('desc')
  }
}
```

### Controlled inputs and forms

The search input is fully controlled — React owns the value and re-renders on each keystroke (`AssetTable.tsx:45`). The add-to-watchlist form in `src/components/AddToWatchlist/AddToWatchlist.tsx:13` shows input validation derived from state:

```tsx
const parsed = Number(amount)
const valid = amount.trim() !== '' && Number.isFinite(parsed) && parsed > 0
```

The submit button is `disabled={!valid}`, and the form resets its own state after a successful submit (`setAmount('')`).

## 3. Deeper patterns

### Async fetching with a timeout

All API access is isolated in `src/services/market.ts`. A single generic helper wraps `fetch` with an `AbortController` timeout so a stalled request cannot hang the UI forever:

```ts
async function getJson<T>(url: string): Promise<T> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) {
      throw new Error(`Request failed (${response.status})`)
    }
    return (await response.json()) as T
  } finally {
    clearTimeout(timeout)
  }
}
```

The real endpoints are CoinGecko:

- `GET https://api.coingecko.com/api/v3/coins/markets` — top N coins by market cap, via `fetchMarketAssets(perPage)` (`src/services/market.ts:66`)
- `GET https://api.coingecko.com/api/v3/coins/{id}/market_chart` — price history, via `fetchPriceHistory(id, days)` (`src/services/market.ts:86`)
- `GET https://api.coingecko.com/api/v3/global` — market-wide stats, via `fetchGlobalStats()` (`src/services/market.ts:92`)

The service also maps CoinGecko's snake_case payload (e.g. `current_price`) onto the app's camelCase `MarketAsset` shape in `toAsset`, using `?? 0` fallbacks for missing values.

### Custom hooks: useMarketData

`src/hooks/useMarketData.ts` encapsulates all "load the market" logic behind a small state machine. It tracks `assets`, `global`, `loading`, `error`, and `lastUpdated`, and exposes `refresh`:

```ts
const load = useCallback(async () => {
  if (!active.current) return
  setLoading(true)
  setError(null)
  try {
    const [assetList, stats] = await Promise.all([fetchMarketAssets(20), fetchGlobalStats()])
    if (!active.current) return
    setAssets(assetList)
    setGlobal(stats)
    setLastUpdated(Date.now())
  } catch (err) {
    if (!active.current) return
    setError(err instanceof Error ? err.message : 'Failed to load market data')
  } finally {
    if (active.current) setLoading(false)
  }
}, [])
```

Two requests run in parallel with `Promise.all`. The `active` ref guards against setting state after unmount. The hook also sets up a 60-second poll and a focus-refresh on `visibilitychange`:

```ts
const interval = window.setInterval(() => {
  void load()
}, POLL_MS)

const onVisible = () => {
  if (document.visibilityState === 'visible') void load()
}
document.addEventListener('visibilitychange', onVisible)

return () => {
  active.current = false
  window.clearInterval(interval)
  document.removeEventListener('visibilitychange', onVisible)
}
```

`POLL_MS = 60_000` is a module constant at the top of the file.

### Custom hooks: usePriceHistory

Price history has a different problem: rapid range switching can produce out-of-order responses. `src/hooks/usePriceHistory.ts` uses a monotonic `seq` counter so only the latest request is allowed to write state:

```ts
const load = useCallback(async (id: string, range: RangeId) => {
  const current = ++seq.current
  setLoading(true)
  setError(null)
  try {
    const history: PricePoint[] = await fetchPriceHistory(id, RANGE_DAYS[range])
    if (current !== seq.current) return   // stale response, discard
    setPoints(normalizeHistory(downsample(history, 130)))
  } catch (err) {
    if (current !== seq.current) return
    setError(err instanceof Error ? err.message : 'Failed to load price history')
  } finally {
    if (current === seq.current) setLoading(false)
  }
}, [])
```

The unmount cleanup bumps the counter so any in-flight request is ignored. `RANGE_DAYS` maps `'1d' | '7d' | '30d' | '90d'` to day counts (`src/services/market.ts:79`).

### Data shaping: downsampling

Charts only need ~130 points, but 90 days of CoinGecko history can be much larger. `src/utils/market.ts:15` downsamples to evenly spaced points, always keeping the last one:

```ts
export function downsample(points: PricePoint[], maxPoints: number): PricePoint[] {
  if (points.length <= maxPoints) return points
  const step = points.length / maxPoints
  const out: PricePoint[] = []
  for (let i = 0; i < maxPoints; i++) {
    out.push(points[Math.min(points.length - 1, Math.floor(i * step))])
  }
  out[out.length - 1] = points[points.length - 1]
  return out
}
```

### Persistence: useLocalStorageState

`src/hooks/useLocalStorageState.ts` is a generic `useState` variant that seeds from localStorage lazily and writes back on change:

```ts
const [state, setState] = useState<T>(() => {
  try {
    const stored = window.localStorage.getItem(key)
    return stored !== null ? (JSON.parse(stored) as T) : initialValue
  } catch {
    return initialValue
  }
})

useEffect(() => {
  try {
    window.localStorage.setItem(key, JSON.stringify(state))
  } catch {
    // storage unavailable
  }
}, [key, state])
```

`App` uses it for the watchlist: `useLocalStorageState<WatchlistEntry[]>('crypto-watchlist', [])` (`src/App.tsx:18`). The try/catch matters — `localStorage` can throw (private browsing, quota), and the app must not crash.

### A dependency-free SVG chart

`src/components/LineChart/LineChart.tsx` draws the chart with raw SVG — no chart library. It computes a line path and an area path from the points:

```ts
const linePath = points
  .map((point, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(2)} ${y(point.value).toFixed(2)}`)
  .join(' ')
```

Coordinates come from an explicit coordinate mapping with fixed padding constants (`W`, `H`, `PAD_L`, ...) and min/max scaling:

```ts
const x = (index: number): number => (n <= 1 ? PAD_L + plotW / 2 : PAD_L + (index / (n - 1)) * plotW)
const y = (value: number): number => PAD_T + (1 - (value - min) / (max - min)) * plotH
```

Hover interaction is tracked with `useRef<SVGSVGElement>` + a `mouseMove` handler that converts pixel position back to a point index, storing only the index in state (`hover`), then rendering a crosshair `<line>`, a `<circle>`, and an HTML tooltip.

## 4. Architecture and data flow

All state lives in `App`; data flows down, events flow up.

- `App` owns `selectedId`, `range`, and `entries` (the watchlist). `src/App.tsx:14`.
- Data comes from `useMarketData()`; chart data from `usePriceHistory()` (consumed inside `PriceChart`).
- The table reports a selection upward via `onSelect`; `PriceChart` reports range changes via `onRangeChange`.
- Watchlist mutations go through pure helpers from `src/utils/portfolio.ts` (`addEntry`, `updateAmount`, `removeEntry`, `sortEntries`), all of which return new arrays instead of mutating.

`addEntry` merges by `assetId` so adding the same coin twice accumulates the amount:

```ts
const existing = entries.find((item) => item.assetId === entry.assetId)
if (existing) {
  return entries.map((item) =>
    item.assetId === entry.assetId ? { ...item, amount: item.amount + entry.amount } : item,
  )
}
return [...entries, entry]
```

Live USD value for each entry and the total is derived at render time using a `priceOf` lookup memoized over `assets` (`src/App.tsx:28`), demonstrating `useMemo` for keeping a callback identity stable.

The split is: `services/` = I/O, `hooks/` = stateful data logic, `utils/` = pure functions, `components/` = rendering.

## 5. Taking it further

Ideas that follow naturally from this codebase's own patterns:

- Split `App` further — `useMarketData` already isolates data; a `useWatchlist` hook could do the same for the watchlist state currently in `App.tsx`.
- Move the chart into a canvas or add zoom/pan, building on the manual SVG math in `LineChart.tsx`.
- Add error retry/backoff, or refresh-on-reconnect (`navigator.onLine`), alongside the existing `setInterval` + `visibilitychange` polling in `useMarketData.ts`.
- Add tests for the pure functions in `src/utils/` (`format.ts`, `market.ts`, `portfolio.ts`) — they are deliberately side-effect free for exactly this reason.
- Extract `Header`'s repeated stat block or the chart stats `dl` in `PriceChart.tsx` into reusable components.
