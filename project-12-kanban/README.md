# Kanban Board

A single-page Kanban board in React + TypeScript where tasks live in four columns and can be created, edited, deleted, searched, and dragged between columns, with the whole board persisted to localStorage.

## Features
- Four fixed columns (Backlog, To Do, In Progress, Done) defined as data in `src/data/board.ts`.
- Create, edit, and delete tasks through a modal form (`src/components/TaskModal/TaskModal.tsx`).
- Native HTML5 drag and drop to move tasks between columns and reorder them within a column, with a visual drop indicator.
- Keyboard/click fallback: left/right move buttons on every card.
- Tagging (feature, bug, chore, design, idea) with per-tag colors.
- Live search across title, description, and tag label; drag-and-drop is paused while filtering.
- Board persists across reloads via localStorage.
- Overdue detection and human-friendly date formatting.
- Seeded with sample tasks on first run.

## Run it
npm install
npm run dev

Other scripts: `npm run build`, `npm run lint` (oxlint), `npm run preview`.

## Key files
| Path | What it does |
| --- | --- |
| `src/main.tsx` | Entry point; mounts `App` inside `StrictMode` |
| `src/App.tsx` | Root component; owns UI state and wires all handlers |
| `src/hooks/useKanban.ts` | Board CRUD operations: `add`, `update`, `remove`, `move` |
| `src/hooks/useLocalStorageState.ts` | `useState` synced to localStorage |
| `src/utils/board.ts` | Pure helpers: `moveTask`, `countTasks`, `columnOfTask` |
| `src/utils/date.ts` | Date formatting and overdue checks |
| `src/data/board.ts` | Column definitions and tag catalog |
| `src/types.ts` | Shared TypeScript types (`Task`, `BoardState`, `DropTarget`) |
| `src/components/Board/Board.tsx` | Renders columns; applies the search filter |
| `src/components/BoardColumn/BoardColumn.tsx` | One column; drop zone and drop indicator |
| `src/components/BoardHeader/BoardHeader.tsx` | Brand, task count, search input, "New task" button |
| `src/components/TaskCard/TaskCard.tsx` | One task card; drag source, move buttons |
| `src/components/TaskModal/TaskModal.tsx` | Create/edit task dialog form |

## Architecture
`App.tsx` is the single owner of UI state (search, drag, modal). The `useKanban` hook owns the board data — persisted through `useLocalStorageState` — and exposes `add`/`update`/`remove`/`move`. Data flows down through `Board` -> `BoardColumn` -> `TaskCard`; user actions bubble back up through callback props. Pure helpers live in `src/utils/`, constants in `src/data/`, and each component is co-located with its own CSS file.

```
src/
  main.tsx
  App.tsx
  types.ts
  data/board.ts
  hooks/
    useKanban.ts
    useLocalStorageState.ts
  utils/
    board.ts
    date.ts
  components/
    Board/
    BoardColumn/
    BoardHeader/
    TaskCard/
    TaskModal/
```

## Docs
See `docs/BUILDING.md` for a basics-to-advanced walkthrough of how this app is built.
