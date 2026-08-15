# Analytics Dashboard

A single-page React dashboard that turns a seeded, synthetic sales dataset into live-looking KPIs, SVG charts, and product rankings, all filterable by date range.

## Features

- Four KPI cards (Revenue, Orders, Visitors, Conversion) with percent deltas against the previous period (`src/utils/stats.ts`)
- Date-range filter: 7D / 30D / 90D / All (`src/components/RangeFilter/RangeFilter.tsx`)
- Hand-rolled SVG charts, no chart library:
  - Line chart with hover tooltip (`src/components/charts/LineChart.tsx`)
  - Bar chart for daily orders (`src/components/charts/BarChart.tsx`)
  - Category donut with legend (`src/components/charts/CategoryDonut.tsx`)
- Top products table with revenue bars (`src/components/TopProducts/TopProducts.tsx`)
- Deterministic demo data (seeded PRNG, 240 days) generated at module load (`src/data/dataset.ts`)
- Responsive CSS Grid layout with light/dark theme via CSS variables (`src/index.css`)
- React 19 + TypeScript + Vite, linted with Oxlint

## Run it

```
npm install
npm run dev
```

Other scripts from `package.json`: `npm run build` (`tsc -b && vite build`), `npm run lint` (`oxlint`), `npm run preview`.

## Key files

| Path | What it does |
| --- | --- |
| src/main.tsx | React entry point: mounts `<App />` into `#root` inside `StrictMode` |
| src/App.tsx | Root component: owns the range state and composes the dashboard |
| src/types.ts | Shared types: `RangeId`, `DailyPoint`, `ChartPoint`, `DayWindow`, `Product` |
| src/data/dataset.ts | Builds the deterministic demo dataset (products, daily points, product-days) |
| src/utils/dates.ts | Date-string math: `addDays`, `dayCountBetween`, `toUtcMs` |
| src/utils/format.ts | Number formatting: currency, compact, deltas, short dates |
| src/utils/stats.ts | Pure aggregation: KPI computation, series slicing, product/category totals |
| src/components/RangeFilter | 7D/30D/90D/All segmented control |
| src/components/KpiCard | Label + value + up/down delta card |
| src/components/charts | `ChartCard` wrapper plus `LineChart`, `BarChart`, `CategoryDonut` (SVG) |
| src/components/TopProducts | Ranked product table with revenue bars |

## Architecture

The app is a single screen. `App` holds one piece of state -- the selected `RangeId` -- and derives everything else inside a `useMemo`, so all aggregation stays in pure functions in `src/utils/stats.ts` and all rendering stays in small presentational components under `src/components`.

```
src/
  App.tsx
  main.tsx
  types.ts
  components/
    charts/      ChartCard, LineChart, BarChart, CategoryDonut
    KpiCard/     KpiCard
    RangeFilter/ RangeFilter
    TopProducts/ TopProducts
  data/dataset.ts
  utils/  dates.ts, format.ts, stats.ts
```

## Docs

See docs/BUILDING.md for a basics-to-advanced walkthrough of how this dashboard is built.
