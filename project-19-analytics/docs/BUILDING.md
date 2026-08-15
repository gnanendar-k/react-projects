# Building Analytics Dashboard -- from basics to advanced

This walkthrough explains how the Analytics Dashboard is built, from the HTML entry point to the hand-rolled SVG charts. The project is deliberately small (React 19, TypeScript, Vite -- no routing, no state or chart library), so it maps cleanly onto a React roadmap: components and props, then state and controlled components, then pure aggregation, memoized derived data, and SVG rendering. Every section quotes real code; read along with the files under `src/`.

## 1. Basics -- the foundation

### Vite + React + TypeScript scaffold

`package.json` shows the full dependency surface: only `react` and `react-dom` at runtime, with `vite`, `typescript`, `@vitejs/plugin-react`, and `oxlint` for tooling. Its scripts are `dev` (vite), `build` (`tsc -b && vite build`), `lint` (`oxlint`), and `preview` (vite preview). `vite.config.ts` is the default single-plugin setup. `index.html` is the only HTML file: it sets the page title to "Analytics Dashboard" and declares the `#root` div plus `<script type="module" src="/src/main.tsx">`.

`src/main.tsx` starts React: `createRoot` takes `#root` and renders `<App />` inside `StrictMode`, which double-invokes renders and effects in development to surface bugs.

```tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

### Components are functions of props

Every UI piece in `src/components` is a plain function component. `KpiCard` (`src/components/KpiCard/KpiCard.tsx`) is the smallest example: it takes three props, returns JSX, and has no logic of its own. Each component gets its own folder with a co-located `.css` (e.g. `KpiCard/kpi-card.css`), and class names follow a `block__element--modifier` scheme.

```tsx
function KpiCard({ label, value, delta }: KpiCardProps) {
  return (
    <article className="kpi-card">
      <span className="kpi-card__label">{label}</span>
      ...
```

`ChartCard` (`src/components/charts/ChartCard.tsx`) adds composition: it takes `children: ReactNode` plus a title/subtitle and wraps any chart.

```tsx
function ChartCard({ title, subtitle, children }: ChartCardProps) {
  return (
    <section className="chart-card">
      ...
      {children}
    </section>
  )
}
```

`App.tsx` uses it to frame every chart: `<ChartCard title="Revenue" subtitle="Daily gross revenue">...</ChartCard>`. Components are imported by default export, and props interfaces are defined in their own files.

## 2. State and interaction

### One piece of state, lifted up

`App` (`src/App.tsx`) owns the only state in the app -- the selected date range -- and everything on the dashboard derives from it. `RangeId` lives in `src/types.ts` as a union of four string literals: `'7d' | '30d' | '90d' | 'all'`.

```tsx
const [range, setRange] = useState<RangeId>('30d')
```

### A controlled component

`RangeFilter` (`src/components/RangeFilter/RangeFilter.tsx`) keeps no state: it receives the current value and an `onChange` callback and reports user choices upward. The options come from the `RANGES` constant in `src/utils/stats.ts`.

```tsx
function RangeFilter({ value, onChange }: RangeFilterProps) {
  return (
    <div className="range-filter" role="group" aria-label="Date range">
      {RANGES.map((range) => (
        <button
          key={range.id}
          type="button"
          className={`range-filter__button${value === range.id ? ' range-filter__button--active' : ''}`}
          onClick={() => onChange(range.id)}
        >
          {range.label}
        </button>
      ))}
    </div>
  )
}
```

Wired in `App` as `<RangeFilter value={range} onChange={setRange} />`, `setRange` is the state setter itself, so the parent re-renders on change. This is the standard "lift state up, pass data down" pattern.

### Hover interaction in a chart

`LineChart` (`src/components/charts/LineChart.tsx`) is the most interactive component. It uses `useRef` to reach into the rendered SVG and `useState` to remember which data index is hovered; mouse pixels are converted into a fraction of the plot area, then into a data index.

```tsx
const svgRef = useRef<SVGSVGElement | null>(null)
const [hover, setHover] = useState<number | null>(null)

const handleMove = (event: React.MouseEvent) => {
  const rect = svgRef.current?.getBoundingClientRect()
  if (!rect) return
  const px = ((event.clientX - rect.left) / rect.width) * W
  const ratio = Math.min(1, Math.max(0, (px - PAD_L) / plotW))
  setHover(Math.round(ratio * (n - 1)))
}
```

`onMouseLeave` resets `hover` to `null`; when a point is hovered, a crosshair, a dot, and an absolutely-positioned tooltip render, positioned by the same `x()` scale and filled by `formatLabel`/`formatValue`. `KpiCard` shows a smaller idea: it picks an up/down arrow glyph and a CSS class based on whether `delta` is negative or null.

## 3. Deeper patterns -- aggregation and derived data

### Deterministic demo data

`src/data/dataset.ts` fetches nothing. It builds a stable fake dataset at module load with a seeded PRNG (`mulberry32`), 240 days ending 2026-08-13, so every run renders identical numbers. The model builds up from units: product units are simulated, orders and revenue derive from units, and visitors derive from orders via a conversion rate.

```ts
export function buildDataset(seed = 42, dayCount = 240): Dataset {
  const rand = mulberry32(seed)
  const endMs = Date.UTC(2026, 7, 13)
  ...
  const weekendBoost = dayOfWeek === 0 || dayOfWeek === 6 ? 1.3 : 1
  const spike = rand() < 0.04 ? 1.5 + rand() * 0.8 : 1
```

The dataset is exported once: `export const DATASET: Dataset = buildDataset()`.

### Pure functions, no side effects

All the math lives in `src/utils/`, which has no JSX and no React imports: `dates.ts` (date-string math like `addDays`, `dayCountBetween`), `format.ts` (display helpers like `formatCurrency`, `formatCompact`, `formatDelta`), and `stats.ts` (the aggregation engine).

`computeKpis` in `stats.ts` slices the current window, sums it, computes the previous window, and builds percentage deltas. For `all` there is no previous period, so deltas are `null`; otherwise it compares against `previousWindow(window)` via `percentDelta`. The zero-division guards (`previous === 0`, `visitors === 0`) are deliberate.

```ts
export function computeKpis(days: DailyPoint[], range: RangeId): Kpis {
  const window = rangeDates(range, days)
  const current = sumRange(days, window)

  if (range === 'all') {
    const conversion = current.visitors === 0 ? 0 : (current.orders / current.visitors) * 100
    ...
```

### Map-based aggregation

`aggregateProducts` and `revenueByCategory` use a `Map` to accumulate totals keyed by id/category, then sort descending by revenue -- join by id with a `Map`, accumulate, then narrow with a type-guard `.filter(...)`. `seriesForRange` is another trick -- it takes an accessor (`(day) => day.revenue`) so one function builds a series for revenue, orders, or visitors.

```ts
export function aggregateProducts(products, productDays, window): ProductAggregate[] {
  const byId = new Map(products.map((product) => [product.id, product]))
  const totals = new Map<string, { units: number; revenue: number }>()

  for (const day of productDays) {
    if (day.date < window.start || day.date > window.end) continue
    const current = totals.get(day.productId) ?? { units: 0, revenue: 0 }
    current.units += day.units
    const product = byId.get(day.productId)
    if (product) current.revenue += day.units * product.price
    totals.set(day.productId, current)
  }

  return [...totals.entries()]
    ...
    .filter((row): row is ProductAggregate => row !== null)
    .sort((a, b) => b.revenue - a.revenue)
}
```

### Memoizing derived data

`App` wraps all aggregation in a single `useMemo` keyed on `range`, so computations only re-run when the range changes; the resulting `view` object flows down as props, every child is presentational, and only `App` knows about the data.

```tsx
const view = useMemo(() => {
  const window = rangeDates(range, DATASET.days)
  const kpis = computeKpis(DATASET.days, range)
  const revenueSeries = seriesForRange(DATASET.days, window, (day) => day.revenue)
  ...
  const products = aggregateProducts(DATASET.products, DATASET.productDays, window)
  const categories = revenueByCategory(DATASET.products, DATASET.productDays, window).map(
    (item) => ({ category: item.category, value: item.revenue, color: CATEGORY_COLORS[item.category] ?? '#94a3b8' }),
  )
  return { window, kpis, revenueSeries, ordersSeries, visitorsSeries, products, categories }
}, [range])
```

## 4. Architecture and data flow

### Data flow in one direction

```
range state (useState in App)
    -> useMemo view (all aggregation)
        -> presentational components as props
            -> charts/table render SVG and HTML
```

`types.ts` is the contract that makes this possible: `DailyPoint`, `ChartPoint`, `DayWindow`, `Product`, `ProductDay` flow between `utils`, `data`, and `components` without circular imports.

### Rendering SVG charts by hand

The charts in `src/components/charts` contain zero chart libraries. They scale data into a fixed `viewBox` with a few constants and two scale functions:

```ts
const W = 640
const H = 200
...
const x = (index: number): number => (n <= 1 ? PAD_L + plotW / 2 : PAD_L + (index / (n - 1)) * plotW)
const y = (value: number): number => PAD_T + (1 - (max === 0 ? 0 : value / max)) * plotH
```

`LineChart` builds a `<path>` from `M`/`L` commands plus a filled area path, draws grid lines from `GRID_FRACTIONS = [0, 0.25, 0.5, 0.75, 1]`, and thins x-axis labels with `axisStep`. `BarChart` reuses the same scale functions and renders `<rect>`s. `CategoryDonut` draws proportional segments with `strokeDasharray` on circles: `strokeDasharray={Math.max(0, segment.dash)} ${circumference}` with `strokeDashoffset={segment.offset}`. SVG stays responsive because `viewBox` fixes the coordinate space while `charts.css` sets `width: 100%; height: auto` on `.chart__svg`; formatter functions (`formatCompact`, `formatDayShort`) are injected as props, so charts stay presentation-agnostic.

### CSS strategy

`src/index.css` defines design tokens on `:root` (`--bg`, `--surface`, `--accent`, `--border`, ...) and redefines them under `@media (prefers-color-scheme: dark)`. Component CSS consumes only variables, never hard-coded colors. Layout is CSS Grid: `App.css` uses `repeat(4, 1fr)` for KPIs and `2fr 1fr` for chart rows, collapsing to one column below `56rem`.

## 5. Taking it further

Everything below is a suggestion, not existing code.

- **Real data.** Replace `DATASET` in `src/data/dataset.ts` with a `fetch` inside `useEffect` and add loading/error states; the rest of the pipeline already treats data as a prop.
- **Persist the range.** The `useState` in `App` resets on reload; read the initial value from `localStorage` and write it in a `useEffect`, a natural first step toward `useReducer` or a state library.
- **Sharpen the range model.** `rangeDates` only supports fixed windows; a date-range picker would exercise `previousWindow` and `dayCountBetween`.
- **Test the pure functions.** `src/utils/*.ts` have no React imports, so they are trivial to test with Vitest -- a good reason to keep aggregation separate from rendering.
- **Accessibility.** `LineChart`'s tooltip is mouse-only; keyboard-focusable points or a table fallback would help.
- **More interaction.** `CategoryDonut` is static; hover-to-highlight or click-to-filter are natural extensions of the `hover` pattern in `LineChart`.
- **Code splitting / routing.** With several dashboards, `react-router` and lazy-loaded routes would turn `App` into a multi-page shell.
