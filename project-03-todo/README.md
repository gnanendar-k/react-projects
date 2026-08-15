# Todo App

A TypeScript + React todo manager with priority levels, due dates, live filtering, search, and localStorage persistence.

## Features

- Add todos with text, a priority (`low`/`medium`/`high`), and an optional due date (`src/components/TodoForm/TodoForm.tsx`)
- Toggle todos complete/active with a checkbox or by clicking the row (`src/components/TodoItem/TodoItem.tsx`)
- Inline edit: press Enter to save, Escape to cancel (`src/components/TodoItem/TodoItem.tsx`)
- Delete individual todos and clear all completed at once (`src/components/TodoFooter/TodoFooter.tsx`)
- Filter by All / Active / Completed and free-text search across todo text (`src/components/TodoFilters/TodoFilters.tsx`)
- Overdue highlighting for past due dates on open todos (`src/components/TodoItem/TodoItem.tsx`)
- Live active/total counts and a "Clear completed (n)" action (`src/components/TodoHeader/TodoHeader.tsx`, `src/components/TodoFooter/TodoFooter.tsx`)
- State persists to `localStorage` via a custom hook; the app seeds three sample todos (`src/hooks/useLocalStorageState.ts`, `src/components/TodoApp/TodoApp.tsx`)
- Styled with plain CSS using a BEM-ish naming scheme (`src/components/*/...css`, `src/index.css`)

## Run it

```
npm install
npm run dev
```

Other scripts (from `package.json`): `npm run build` (typecheck + Vite build), `npm run lint` (oxlint), `npm run preview`.

## Key files

| Path | What it does |
| --- | --- |
| `src/main.tsx` | Entry point: `createRoot` + `<StrictMode>` |
| `src/App.tsx` | Root component, renders `TodoApp` |
| `src/types.ts` | Shared `Todo`, `TodoPriority`, `TodoFilter`, `TodoInput` types |
| `src/hooks/useLocalStorageState.ts` | Custom hook that syncs state to `localStorage` |
| `src/components/TodoApp/TodoApp.tsx` | Owns all todo/filter/search state; add/toggle/edit/delete handlers; derived counts |
| `src/components/TodoForm/TodoForm.tsx` | Controlled form for adding todos |
| `src/components/TodoFilters/TodoFilters.tsx` | Filter buttons + search input |
| `src/components/TodoList/TodoList.tsx` | Renders the list or an empty-state message |
| `src/components/TodoItem/TodoItem.tsx` | Single row: toggle, inline edit, delete, overdue badge |
| `src/components/TodoHeader/TodoHeader.tsx` | Title and active-count subtitle |
| `src/components/TodoFooter/TodoFooter.tsx` | Remaining count and clear-completed action |

## Architecture

`TodoApp` is the single owner of state. It keeps the `todos` array (in `useLocalStorageState`), plus `filter` and `search` in plain `useState`. Everything below it is presentational: parent components pass data down as props and child components raise events through callback props (`onToggle`, `onEdit`, `onDelete`, ...). Derivable values such as `activeCount` and `completedCount` are computed during render rather than stored, and the filtered list is memoized with `useMemo`.

```
src/
  main.tsx
  App.tsx
  types.ts
  index.css
  App.css
  hooks/
    useLocalStorageState.ts
  components/
    TodoApp/    TodoApp.tsx        todo-app.css
    TodoHeader/ TodoHeader.tsx     TodoHeader.css
    TodoForm/   TodoForm.tsx       TodoForm.css
    TodoFilters/ TodoFilters.tsx   TodoFilters.css
    TodoList/   TodoList.tsx       TodoList.css
    TodoItem/   TodoItem.tsx       todo-item.css
    TodoFooter/ TodoFooter.tsx     TodoFooter.css
```

## Docs

See [docs/BUILDING.md](docs/BUILDING.md) for a basics-to-advanced walkthrough of how the app is built.
