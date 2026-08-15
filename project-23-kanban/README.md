# Kanban Board

A single-page Kanban board built with React 19 + TypeScript + Vite that manages tasks across columns with drag-and-drop, live search, due-date awareness, and localStorage persistence.

## Features

- Three seeded columns (Backlog, In Progress, Done) from `src/data/seed.ts`
- Create, edit, and delete tasks in a modal form (`src/components/TaskForm/TaskForm.tsx`)
- Drag-and-drop cards between and within columns using the HTML5 Drag and Drop API (`src/components/ColumnView/ColumnView.tsx`)
- Live search across title, description, and labels (`searchTasks` in `src/utils/board.ts`)
- Due-date states (overdue / soon / upcoming) and relative labels such as "Today" and "Overdue Aug 3" (`dueState` / `dueLabel` in `src/utils/board.ts`)
- Derived board stats: total, in progress, overdue, and a done-percentage progress bar (`BoardHeader`)
- Board state persisted to `localStorage` via the `useLocalStorageState` hook

## Run it

```
npm install
npm run dev
```

Other scripts: `npm run build` (type-checks with `tsc -b`, then `vite build`), `npm run lint` (oxlint), `npm run preview`.

## Key files

| Path | What it does |
| --- | --- |
| `src/App.tsx` | Top-level component; owns board, search, form, and drag state |
| `src/main.tsx` | React entry point (`createRoot` + `StrictMode`) |
| `src/types.ts` | `Task`, `Column`, `Board` types plus `PRIORITIES` and `LABEL_COLORS` |
| `src/data/seed.ts` | `buildSeedBoard()` seed data for first run |
| `src/hooks/useLocalStorageState.ts` | `useState`-like state synced to localStorage |
| `src/utils/board.ts` | Pure board operations: add/update/remove/move, stats, search, due logic |
| `src/utils/dates.ts` | `YYYY-MM-DD` date keys, add days, relative formatting |
| `src/components/BoardHeader/BoardHeader.tsx` | Stats, search input, "New task" button, progress bar |
| `src/components/ColumnView/ColumnView.tsx` | Column with drop indicators and drag/drop handlers |
| `src/components/TaskCard/TaskCard.tsx` | Draggable card: priority, labels, due badge |

## Architecture

`App.tsx` owns the entire board state (columns + tasks) and passes it down as props, so every mutation flows through one `setBoard`. Pure functions in `src/utils/board.ts` compute new board objects immutably; components stay presentational and only call callbacks like `onMoveTask`, `onSave`, and `onEditTask`.

```
src/
  App.tsx
  main.tsx
  types.ts
  App.css
  index.css
  components/
    BoardHeader/
    ColumnView/
    TaskCard/
    TaskForm/
  hooks/
    useLocalStorageState.ts
  utils/
    board.ts
    dates.ts
  data/
    seed.ts
```

## Docs

See [docs/BUILDING.md](docs/BUILDING.md) for a from-basics-to-advanced walkthrough of how the app is built.
