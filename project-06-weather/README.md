# Weather Dashboard

A React + TypeScript single-page app that searches for a city, resolves it to coordinates, and renders current conditions plus a 7-day forecast fetched from the free Open-Meteo APIs.

## Features

- City search backed by the Open-Meteo geocoding API (`searchCities` in `src/services/weatherApi.ts`, base URL `https://geocoding-api.open-meteo.com/v1/search`).
- Current weather: temperature, feels-like, humidity, wind speed, day/night, and a human-readable condition label (`src/components/CurrentWeather/CurrentWeather.tsx`).
- 7-day forecast: weekday, condition, precipitation, and min/max temperatures (`src/components/Forecast/Forecast.tsx`).
- "Use my location" button that calls `navigator.geolocation.getCurrentPosition` to fetch weather for your current position (`handleLocate` in `src/components/WeatherApp/WeatherApp.tsx`).
- Recent searches persisted to `localStorage` under the key `recent-searches`, capped at 6 entries (`src/hooks/useLocalStorageState.ts`, `MAX_RECENT`).
- Request cancellation with `AbortController` so stale responses never overwrite newer ones (`src/hooks/useWeather.ts`, `src/hooks/useCitySearch.ts`).
- Explicit loading, error, retry, and empty states with ARIA roles (`role="status"`, `role="alert"`) in `WeatherApp.tsx`.

## Run it

```sh
npm install
npm run dev
```

Other scripts from `package.json`: `npm run build` (type-check + Vite build), `npm run lint` (Oxlint), `npm run preview`.

## Key files

| Path | What it does |
| --- | --- |
| `src/main.tsx` | Entry point: mounts `<App />` inside `<StrictMode>` with `createRoot`. |
| `src/App.tsx` | Root component; renders `<WeatherApp />`. |
| `src/components/WeatherApp/WeatherApp.tsx` | Orchestrator: owns selected location, recent searches, geolocation, and the four view states. |
| `src/components/SearchBar/SearchBar.tsx` | Search form (controlled input) and "Use my location" button. |
| `src/components/SearchResults/SearchResults.tsx` | Renders city results per search status. |
| `src/components/RecentSearches/RecentSearches.tsx` | Renders persisted recent locations. |
| `src/components/CurrentWeather/CurrentWeather.tsx` | Renders current conditions for the selected location. |
| `src/components/Forecast/Forecast.tsx` | Renders the 7-day forecast list. |
| `src/hooks/useWeather.ts` | Server-state hook: fetches weather on location change, cancels on change/unmount, exposes `reload`. |
| `src/hooks/useCitySearch.ts` | Search-state hook: debounces nothing, aborts prior request per search. |
| `src/hooks/useLocalStorageState.ts` | `useState`-like hook backed by `localStorage`. |
| `src/services/weatherApi.ts` | The only module that talks to the network: geocoding + forecast fetches. |
| `src/utils/weather.ts` | Pure helpers: `weatherLabel`, `formatTemp`, `weekdayLabel`, `isAbortError`. |
| `src/types.ts` | Shared TypeScript types: `Location`, `City`, `Weather`, `ForecastDay`, `AsyncStatus`. |

## Architecture

The app is a layered composition: `App.tsx` renders the single container component `WeatherApp`, which owns all shared state (selected location, recent list, geolocation) and delegates rendering to presentational components (`SearchBar`, `SearchResults`, `RecentSearches`, `CurrentWeather`, `Forecast`). Network calls are isolated in `src/services/weatherApi.ts`, async state is encapsulated in custom hooks, and pure formatting logic lives in `src/utils/weather.ts`. There is no state-management library; data flows one way from `WeatherApp` down through props.

```
src/
  main.tsx
  App.tsx
  App.css
  index.css
  types.ts
  components/
    WeatherApp/       WeatherApp.tsx (+ css)
    SearchBar/        SearchBar.tsx (+ css)
    SearchResults/    SearchResults.tsx (+ css)
    RecentSearches/   RecentSearches.tsx (+ css)
    CurrentWeather/   CurrentWeather.tsx (+ css)
    Forecast/         Forecast.tsx (+ css)
  hooks/
    useWeather.ts
    useCitySearch.ts
    useLocalStorageState.ts
  services/
    weatherApi.ts
  utils/
    weather.ts
```

## Docs

See `docs/BUILDING.md` for a basics-to-advanced walkthrough of how this app is built.
