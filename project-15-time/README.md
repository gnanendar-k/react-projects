# Time Tracker

A single-page time-tracking app that records how long you spend on each task, with a live ticking timer, today/weekly summaries, a per-day bar chart, and browser persistence via localStorage.

## Features

- Create tasks and start/stop a per-task timer; only one task can run at a time, starting another auto-commits the current one (`src/hooks/useTimeTracker.ts`)
- Live per-second re-render while a task runs, driven by a `setInterval` effect scoped to the running task (`useTimeTracker.ts:17`)
- Completed intervals are stored as `TimeEntry` records (with `crypto.randomUUID` ids) that survive restarts (`src/types.ts`)
- Inline rename with Enter to commit, Escape to cancel, blur to commit; delete removes a task and its entries (`src/components/TaskList/TaskList.tsx`)
- Summary sidebar: "Today" and "This week" totals plus a Monday-start weekly bar chart (`src/components/SummaryBar/SummaryBar.tsx`)
- Time math kept in pure functions: `formatDuration`, `formatClock`, `startOfDay`, `startOfWeek`, `dayOfWeekIndex`, `taskSeconds`, `todaySeconds`, `weekTotals` (`src/utils/time.ts`)
- Persistence through a custom generic `useLocalStorageState` hook that reads/writes JSON and tolerates corruption or unavailable storage (`src/hooks/useLocalStorageState.ts`)
- Responsive layout and automatic light/dark theming via CSS variables (`src/index.css`), with BEM-style class names and CSS colocated with each component

## Run it

```sh
npm install
npm run dev
```

Other scripts (`package.json`): `npm run build` (type-check with `tsc -b`, then `vite build`), `npm run lint` (oxlint), `npm run preview`.

## Key files

| Path | What it does |
| --- | --- |
| `src/main.tsx` | Entry point: mounts `<App />` under `<StrictMode>` |
| `src/App.tsx` | Top-level component: owns the data flow and layout |
| `src/types.ts` | Shared `Task` and `TimeEntry` interfaces |
| `src/hooks/useTimeTracker.ts` | Core state and business logic (toggle, commit, add, rename, remove) |
| `src/hooks/useLocalStorageState.ts` | Generic `useState`-style hook persisted to `localStorage` |
| `src/utils/time.ts` | Pure helpers for formatting and date math |
| `src/components/AddTask/AddTask.tsx` | Form + controlled input for creating a task |
| `src/components/TaskList/TaskList.tsx` | Task rows with inline rename, start/stop, delete |
| `src/components/SummaryBar/SummaryBar.tsx` | Today/week totals and daily bar chart |
| `src/index.css` / `src/App.css` | Theme variables and app layout |

## Architecture

State lives in `useTimeTracker()`, which returns tasks, entries, the current timestamp, and actions. `App` computes derived values (today, week, per-day totals) with the pure helpers in `src/utils/time.ts` and passes them plus callbacks down to presentational components. `TaskList` renders one `TaskRow` per task; each row keeps only its own inline-edit state.

```
src/
  main.tsx
  App.tsx
  App.css / index.css
  types.ts
  hooks/
    useTimeTracker.ts
    useLocalStorageState.ts
  utils/
    time.ts
  components/
    AddTask/    AddTask.tsx + add-task.css
    TaskList/   TaskList.tsx + task-list.css
    SummaryBar/ SummaryBar.tsx + summary-bar.css
```

## Docs

See `docs/BUILDING.md` for a basics-to-advanced walkthrough of how the app is built.
