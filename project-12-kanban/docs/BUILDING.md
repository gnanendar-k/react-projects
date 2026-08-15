# Building Kanban Board — from basics to advanced

This tutorial walks through the actual code of the Kanban Board app, from the Vite entry point up to custom hooks and native drag and drop. It maps a beginner-to-advanced React roadmap: typed data models and reusable components (basics), controlled forms and lifting state (intermediate), then custom hooks, immutable updates, and HTML5 drag and drop (advanced). Everything below quotes real files; nothing is invented.

## 1. Basics — the foundation

### Bootstrapping with Vite
The app is a Vite + React + TypeScript project. `index.html` is the only HTML file — it declares the title (`Kanban Board`) and a single mount point. `src/main.tsx` is the entry point: `createRoot` from `react-dom/client` (React 19) mounts `<App />` inside `StrictMode`, which double-invokes renders and effects in dev to surface bugs early:

```tsx
// src/main.tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

### The component tree
`App.tsx` composes the four top-level components; `Board` renders `BoardColumn`, which renders `TaskCard`. Each component lives in `src/components/<Name>/` with a co-located CSS file (`board.css`, `board-column.css`, ...):

```tsx
// src/App.tsx
return (
  <div className="app">
    <BoardHeader ... />
    <Board ... />
    {modal && <TaskModal ... />}
  </div>
)
```

### Types come first
`src/types.ts` defines the domain model before any UI exists. `ColumnId` is a union of the four columns, `Task` describes one card, and `BoardState` is the whole board as an object keyed by column:

```ts
// src/types.ts
export type ColumnId = 'backlog' | 'todo' | 'in-progress' | 'done'

export interface Task {
  id: string
  title: string
  description: string
  tag: TagId
  createdAt: string
  dueDate: string
}

export type BoardState = Record<ColumnId, Task[]>
```

## 2. State and interaction

### Local UI state in App
`App.tsx` uses plain `useState` for UI concerns — the search box, the task being dragged, the drop target, and the open modal (a task to edit or `null`, plus its column; one object instead of two booleans):

```tsx
// src/App.tsx
const [search, setSearch] = useState('')
const [dragTaskId, setDragTaskId] = useState<string | null>(null)
const [dropTarget, setDropTarget] = useState<DropTarget | null>(null)
const [modal, setModal] = useState<{ task: Task | null; column: ColumnId } | null>(null)
```

### Controlled form
`TaskModal` is a controlled form: every field is bound to state and updated through `onChange`, the submit handler validates before calling back up, and state is seeded from the task being edited (`task?.title ?? ''`) so the same component serves both create and edit:

```tsx
// src/components/TaskModal/TaskModal.tsx
const [title, setTitle] = useState(task?.title ?? '')
...
const handleSubmit = (event: React.FormEvent) => {
  event.preventDefault()
  if (title.trim() === '') {
    setError('Please enter a title.')
    return
  }
  onSubmit({ title: title.trim(), description: description.trim(), tag, dueDate }, column)
}
```

Lifting state up: the modal's draft only matters once it reaches the board, so `App` passes `handleSubmit` (plus `onDelete`, `onClose`) into `TaskModal`; when the modal calls `onSubmit`, `App` decides whether to `add` or `update` (and possibly `move` the task to another column).

## 3. Deeper patterns

### Custom hooks for data
`useKanban` wraps the board state and exposes `add`, `update`, `remove`, and `move`. Task ids come from the built-in `crypto.randomUUID()` (no id library needed), and every operation is wrapped in `useCallback` so the returned functions keep stable identities:

```tsx
// src/hooks/useKanban.ts
export function useKanban() {
  const [board, setBoard] = useLocalStorageState<BoardState>('kanban-board', seedBoard)
  const add = useCallback((column: ColumnId, draft: TaskDraft) => {
    const task: Task = { ...draft, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
    setBoard((current) => ({ ...current, [column]: [task, ...current[column]] }))
    return task
  }, [setBoard])
  ...
  return { board, add, update, remove, move }
}
```

### Persistence with localStorage
`useLocalStorageState` is a generic hook (type parameter `T`) that initializes `useState` from localStorage and writes every change back with `useEffect`. The lazy initializer runs once, and storage access is wrapped in try/catch so corrupted or unavailable storage cannot crash the app:

```tsx
// src/hooks/useLocalStorageState.ts
const [value, setValue] = useState<T>(() => {
  try {
    const raw = localStorage.getItem(key)
    if (raw !== null) return JSON.parse(raw) as T
  } catch { /* fall through */ }
  return typeof initialValue === 'function' ? (initialValue as () => T)() : initialValue
})

useEffect(() => {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* silent */ }
}, [key, value])
```

### Immutable updates
Every mutation returns new objects and arrays — `current` is never mutated. `add` prepends with the spread operator (`setBoard((current) => ({ ...current, [column]: [task, ...current[column]] }))`), while `update` maps over the column and replaces only the matching task (`current[column].map((task) => (task.id === taskId ? { ...task, ...draft } : task))`).

### Pure helpers — moveTask
Reordering a task across columns is the trickiest logic, so it lives in a pure function in `src/utils/board.ts`, separate from React. It finds the source column, removes the task, computes the insert index from `beforeTaskId`, and splices it in with `slice` — returning a brand-new `BoardState`:

```tsx
// src/utils/board.ts
export function moveTask(board, taskId, toColumn, beforeTaskId): BoardState {
  const fromColumn = (Object.keys(board) as ColumnId[]).find((column) =>
    board[column].some((task) => task.id === taskId),
  )
  ...
  const removedFromSource = board[fromColumn].filter((item) => item.id !== taskId)
  ...
  return { ...board, [fromColumn]: removedFromSource, [toColumn]: nextColumn }
}
```

### Drag and drop (native HTML5)
There is no drag-and-drop library. `TaskCard` is the drag source — it puts the task id on the data transfer:

```tsx
// src/components/TaskCard/TaskCard.tsx
onDragStart={(event) => {
  event.dataTransfer.setData('text/plain', task.id)
  event.dataTransfer.effectAllowed = 'move'
  onDragStart(task.id)
}}
```

`BoardColumn` is the drop zone. Calling `preventDefault()` on `dragOver` is what permits a drop at all:

```tsx
// src/components/BoardColumn/BoardColumn.tsx
onDragOver={(event) => {
  if (!dragActive) return
  event.preventDefault()
  onDragOverColumn(column.id)
}}
```

`App` tracks `dragTaskId` and `dropTarget`. Dropping on a card sets `beforeTaskId` to that card (insert before it); dropping on empty column space sets it to `null` (append at the end). The indicator div renders just before the card where the task would land, and `moveTask` honors the same `beforeTaskId` contract.

### Effects: Escape to close
`TaskModal` registers and removes a window keydown listener with `useEffect`; the cleanup function is essential, or every open modal would stack another listener:

```tsx
// src/components/TaskModal/TaskModal.tsx
useEffect(() => {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') onClose()
  }
  window.addEventListener('keydown', onKeyDown)
  return () => window.removeEventListener('keydown', onKeyDown)
}, [onClose])
```

## 4. Architecture and data flow

### One-way data flow
`useKanban` owns the board data (persisted via `useLocalStorageState`); `App` owns UI state (search, drag, modal). Props flow down: `Board` receives `board`, `query`, and drag state; `BoardColumn` renders the filtered lists; `TaskCard` is purely presentational. Callbacks flow up: `TaskCard` calls `onMove`/`onEdit`/`onDragStart`, which `App` implements and routes into `useKanban`'s `move`/`update`.

### Constants and configuration
`src/data/board.ts` holds the four columns and the tag catalog, and the UI is driven from this data — `Board` maps over `COLUMNS`, `TaskModal` maps over `TAGS` for its select, and `TaskCard` resolves a tag id to label/color via `tagById`:

```tsx
export const COLUMNS: Column[] = [
  { id: 'backlog', title: 'Backlog' },
  { id: 'todo', title: 'To Do' },
  ...
]
export const TAGS: Tag[] = [
  { id: 'feature', label: 'Feature', color: '#8b5cf6' },
  ...
]
```

### Where filtering happens
Filtering happens high up in `Board.tsx`: when `isFiltering`, each column receives only matching tasks. `matchesQuery` checks title, description, and tag label in lowercase, and while filtering `dragActive` is false so drag and drop is paused:

```tsx
// src/components/Board/Board.tsx
tasks={isFiltering
  ? board[column.id].filter((task) => matchesQuery(task, query))
  : board[column.id]}
```

## 5. Taking it further

Ideas grounded in what this codebase already has, roughly in order of difficulty:
- **Configurable columns.** `COLUMNS` is a hardcoded array; move column ids into persisted state and derive the `ColumnId` union from it.
- **Extract drag state.** Drag logic currently lives in `App`; it could become a `useDragAndDrop` hook, with indicator rendering moved into its own component.
- **Add tests.** `moveTask` is already pure and `useLocalStorageState` is generic — both are ready for unit tests.
- **Swap in a DnD library.** Native HTML5 drag and drop has touch/pointer gaps; `react-dnd` or `@dnd-kit` would help, and `moveTask`'s `(taskId, toColumn, beforeTaskId)` API is already the right shape.
- **Polish search and a11y.** Debounce the search input or memoize the filtered lists; the arrow buttons already give a keyboard path, but focus management and `aria-live` announcements would complete keyboard and screen-reader support.
