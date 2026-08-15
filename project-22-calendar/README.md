# Calendar & Events

A client-side month/agenda calendar where you can create, edit, delete, and drag events, with weekly recurring events, conflict detection, and localStorage persistence — built with React 19, TypeScript, and Vite.

## Features

- Month view with a 42-cell grid (`monthGrid` in `src/utils/calendar.ts`) and an agenda view grouped by day.
- Create, edit, and delete events through a modal form (`src/components/EventForm/EventForm.tsx`) with title, date, all-day toggle, start/end times, weekly-recurring toggle, and a color picker.
- Drag-and-drop events between days using native HTML5 drag events (`src/components/MonthView/MonthView.tsx`), with conflict checks blocking moves that overlap a timed event on the target day.
- Time-conflict detection for both new/edited events and drag moves (`conflictsWith` in `src/utils/calendar.ts`).
- Weekly recurring events expanded into per-instance occurrences via `instancesForEvent`.
- Persistence across reloads with a custom `useLocalStorageState` hook (`src/hooks/useLocalStorageState.ts`).
- Seed demo data generated relative to today's date (`buildSeedEvents` in `src/data/seed.ts`).
- Light/dark theme via CSS variables and `prefers-color-scheme` (`src/index.css`).
- Toast-style notice banner that auto-dismisses after 3.2 seconds (App state + `setTimeout` in `src/App.tsx`).

## Run it

```sh
npm install
npm run dev
```

Other scripts: `npm run build` (type-check with `tsc -b`, then `vite build`), `npm run lint` (oxlint), `npm run preview`.

## Key files

| Path | What it does |
| --- | --- |
| `src/main.tsx` | Entry point: renders `<App />` in `<StrictMode>`. |
| `src/App.tsx` | Root component: owns all state, wires views, form, and drag-move logic. |
| `src/types.ts` | `CalendarEvent`, `Occurrence`, `ViewMode` types and the `EVENT_COLORS` palette. |
| `src/utils/calendar.ts` | Pure date math: grid generation, recurrence, overlap/conflict detection, sorting, formatting. |
| `src/hooks/useLocalStorageState.ts` | `useState`-like hook backed by `window.localStorage`. |
| `src/data/seed.ts` | Builds the initial demo events relative to the current date. |
| `src/components/CalendarHeader/CalendarHeader.tsx` | Month navigation, view toggle, and New event button. |
| `src/components/MonthView/MonthView.tsx` | Month grid, day cells, event chips, and drag-and-drop targets. |
| `src/components/AgendaView/AgendaView.tsx` | Day-grouped event list for the current month. |
| `src/components/EventChip/EventChip.tsx` | Draggable per-event pill shown in month cells and as a move source. |
| `src/components/EventForm/EventForm.tsx` | Modal create/edit/delete form with validation and conflict warnings. |

## Architecture

All application state lives in `src/App.tsx`: the current `year`/`month`, `viewMode` ('month' | 'agenda'), the `events` array (persisted via `useLocalStorageState`), and the open modal form. The calendar's date logic is deliberately kept pure and separate from components in `src/utils/calendar.ts`, so the UI is mostly a thin layer that renders derived data (`monthGrid`, `occurrences`, `occurrencesByDay`) and calls back into App to mutate state.

```
src/
  main.tsx
  App.tsx
  types.ts
  index.css
  App.css
  utils/calendar.ts
  hooks/useLocalStorageState.ts
  data/seed.ts
  components/
    CalendarHeader/
    MonthView/
    AgendaView/
    EventChip/
    EventForm/
```

## Docs

See [docs/BUILDING.md](docs/BUILDING.md) for a basics-to-advanced walkthrough of how this app is built.
