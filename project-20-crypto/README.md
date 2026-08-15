# Crypto Tracker

A React + TypeScript dashboard that shows live cryptocurrency prices from the CoinGecko API, lets you inspect a selected coin's price history, and tracks a personal watchlist that persists in `localStorage`.

## Features

- Live market overview: global market cap, 24h change, and BTC dominance (src/components/Header/Header.tsx)
- Sortable, searchable table of the top 20 coins by market cap (src/components/AssetTable/AssetTable.tsx, src/utils/market.ts)
- Price chart with 24H / 7D / 1M / 3M ranges, rendered as a hand-rolled SVG line chart (src/components/PriceChart/PriceChart.tsx, src/components/LineChart/LineChart.tsx)
- Data polling: refreshes every 60 seconds and on tab focus via `visibilitychange` (src/hooks/useMarketData.ts)
- Watchlist with editable holdings and live USD value, persisted to localStorage (src/components/Watchlist/Watchlist.tsx, src/hooks/useLocalStorageState.ts)
- Pure utility modules for formatting, sorting, filtering, and portfolio math (src/utils/)

## Run it

```
npm install
npm run dev
```

Other scripts (package.json): `npm run build` (tsc + vite build), `npm run lint` (oxlint), `npm run preview`.

Note: the app requires network access to `https://api.coingecko.com/api/v3`. No API key is needed.

## Key files

| Path | What it does |
| --- | --- |
| src/App.tsx | Root component; owns selection, range, and watchlist state; composes all sections |
| src/types.ts | Shared TypeScript types (`MarketAsset`, `GlobalStats`, `WatchlistEntry`, ...) |
| src/services/market.ts | All CoinGecko API calls with 15s abort timeout and payload-to-type mapping |
| src/hooks/useMarketData.ts | Fetches assets + global stats, polls every 60s, exposes `refresh()` |
| src/hooks/usePriceHistory.ts | Loads, downsamples, and normalizes price history per selected coin/range |
| src/hooks/useLocalStorageState.ts | `useState` synced to localStorage (lazy init + write effect) |
| src/utils/format.ts | Price, compact, percent, and date/time formatters |
| src/utils/market.ts | Search filter, sort, downsampling, change-percent helpers |
| src/utils/portfolio.ts | Watchlist add/update/remove/sort and position value math |
| src/components/AssetTable/AssetTable.tsx | Searchable, sortable coin table with row selection |
| src/components/PriceChart/PriceChart.tsx | Range tabs, chart wiring, and per-coin stats panel |
| src/components/LineChart/LineChart.tsx | Dependency-free SVG line chart with hover tooltip |
| src/components/AddToWatchlist/AddToWatchlist.tsx | Form to add a coin holding to the watchlist |
| src/components/Watchlist/Watchlist.tsx | Watchlist rows, amount editing, removal, total value |
| src/components/Header/Header.tsx | Title, global stats, "last updated", refresh button |

## Architecture

A single top-level `App` component owns almost all state and passes data and callbacks down to small presentational components. Data access is centralized in custom hooks (`useMarketData`, `usePriceHistory`), API calls live in a `services/` layer, and all non-React logic (formatting, sorting, portfolio math) is extracted into pure functions in `src/utils/` so it can be tested in isolation.

```
src/
├── App.tsx                 # state owner + composition
├── main.tsx                # React entry (createRoot + StrictMode)
├── types.ts
├── services/market.ts      # CoinGecko API client
├── hooks/                  # useMarketData, usePriceHistory, useLocalStorageState
├── utils/                  # format, market, portfolio (pure functions)
└── components/
    ├── Header/
    ├── AssetTable/
    ├── PriceChart/
    ├── LineChart/
    ├── AddToWatchlist/
    └── Watchlist/
```

## Docs

See [docs/BUILDING.md](docs/BUILDING.md) for a basics-to-advanced walkthrough of how this app is built.
