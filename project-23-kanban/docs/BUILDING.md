# Building Kanban Board — from basics to advanced

This walkthrough rebuilds the project in your head, from the React fundamentals up to the trickier patterns (HTML5 drag-and-drop, immutable board updates, derived stats, search, and due-date math). Every claim maps to a real file, and every code excerpt is real, trimmed with `...` where shown. The payoff is the pattern the whole app follows: one source of truth in `App.tsx`, pure utilities that never touch React, and presentational components that only render data and call callbacks.

## 1. Basics — the foundation

### Entry point: `createRoot` and `StrictMode`

`src/main.tsx` mounts the app into the `<div id="root">` element declared in `index.html`:
```tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```
`createRoot` is React 18+/19's way to attach a tree; `StrictMode` double-invokes renders and effects in development to surface bugs. `index.html` sets the title (`<title>Kanban Board</title>`) and loads `/src/main.tsx` as a module.

### The domain types

Before any component, `src/types.ts` defines the data shape the whole app is built on:
```ts
export interface Task {
  id: string
  title: string
  description: string
  labels: string[]
  priority: Priority
  dueDate: string | null
  columnId: string
}
```
The board is a flat object — `Board { columns: Column[]; tasks: Task[] }` — where a task points at its column via `columnId` and column order is derived from array order (this matters for the move logic in section 3). `dueDate` is a `YYYY-MM-DD` string or `null`, keeping dates serializable for localStorage. `Column` has an optional `isDone` flag, and `src/types.ts` exports `PRIORITIES` and `LABEL_COLORS` as shared constants.

### Seed data

`src/data/seed.ts` exports `buildSeedBoard()`, a function (not a constant) so the seed can compute due dates relative to today; Done is flagged `isDone: true`, and that single flag drives stats and due-date semantics everywhere else:
```ts
export function buildSeedBoard(): Board {
  const today = todayKey()
  return {
    columns: [
      { id: 'col-backlog', title: 'Backlog', color: '#64748b' },
      // ...In Progress, Done (isDone: true)
    ],
    tasks: [ /* ... nine tasks ... */ ],
  }
}
```

## 2. State and interaction

### State that survives reloads: `useLocalStorageState`

`src/hooks/useLocalStorageState.ts` is a small custom hook that behaves like `useState` but syncs to localStorage. The initial value is lazy, so reading storage happens once, on first render:
```ts
const [state, setState] = useState<T>(() => {
  try {
    const stored = window.localStorage.getItem(key)
    if (stored !== null) return JSON.parse(stored) as T
  } catch {
    // storage unavailable
  }
  // ...falls back to the initial value
})
```
A `useEffect` writes the value back whenever it changes. `App.tsx` uses it as the single source of truth:
```ts
const [board, setBoard] = useLocalStorageState<Board>('kanban-board', buildSeedBoard)
```
Because `buildSeedBoard` is passed as a function (not called), it only runs when nothing is stored yet. The hook's setter accepts an updater function, which every mutation relies on.

### App-level state

`App.tsx` holds four pieces of state: `board` (persisted columns and tasks), `query` (search text), `form` (modal open state, the task being edited, and the target `columnId`), and `dragOver` (the current drop target). The `columnId` in `form` means a new task lands in the column whose "+ Add task" button was clicked.

### The modal form with controlled inputs

`src/components/TaskForm/TaskForm.tsx` is a controlled form — every input is bound to React state and updated via `onChange`:
```tsx
const [title, setTitle] = useState(task?.title ?? '')
const [priority, setPriority] = useState<Priority>(task?.priority ?? 'medium')
const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
const [columnId, setColumnId] = useState(task?.columnId ?? defaultColumnId)
```
Labels are typed as comma-separated text and split into an array on submit. The form is reused for create and edit: on create, `task` is `null`, so the draft id is the sentinel `'new'` and `App.tsx` decides what to do:
```tsx
const handleSave = useCallback(
  (draft: Task) => {
    setBoard((prev) => {
      if (draft.id === 'new') {
        return addTask(prev, { ...draft, id: crypto.randomUUID() })
      }
      return updateTask(prev, draft)
    })
    // ...then closes the modal
  },
  [setBoard],
)
```
`crypto.randomUUID()` generates a fresh id client-side; there is no server. The modal backdrop closes on `onClick`, and the inner form calls `event.stopPropagation()` so clicks inside do not close it.

## 3. Deeper patterns

### Drag-and-drop with `dataTransfer`

The app uses the native HTML5 Drag and Drop API — no drag library. When a card drag starts, `ColumnView` packages the task info as JSON into `dataTransfer`:
```tsx
event.dataTransfer.setData(
  'text/plain',
  JSON.stringify({ taskId: task.id, fromColumnId: task.columnId }),
)
event.dataTransfer.effectAllowed = 'move'
```
`TaskCard` renders as a `<button draggable>` so any part of the card starts the drag (`src/components/TaskCard/TaskCard.tsx`). Drop targets are per-slot: `ColumnView` renders an indicator between every card (and at the column end), tracking the hovered slot in `dragOver`:
```tsx
<div
  className={`column__indicator${isOver(index) ? ' column__indicator--active' : ''}`}
  onDragOver={(event) => {
    event.preventDefault()
    onDragOverSlot(column.id, index)
  }}
  onDrop={handleDrop(column.id, index)}
/>
```
`preventDefault()` in `onDragOver` is required, or the browser refuses the drop; empty columns accept drops via the column body's own handlers, which target index 0. On drop, the payload is parsed back and forwarded up:
```tsx
const raw = event.dataTransfer.getData('text/plain')
if (!raw) return
const { taskId, fromColumnId } = JSON.parse(raw) as { taskId: string; fromColumnId: string }
// ...the parse is try/catch-guarded; then calls onMoveTask
```

### Immutable board updates

All board mutations live in `src/utils/board.ts` as pure functions that return a new `Board`. `addTask` simply appends. `moveTask` is the interesting one — because column order is array order, it rebuilds the target column's list (dropping the moved task first) and splices the task in at a clamped index:
```ts
export function moveTask(board: Board, taskId: string, toColumnId: string, index: number): Board {
  const task = board.tasks.find((item) => item.id === taskId)
  if (!task) return board
  const others = board.tasks.filter((item) => item.id !== taskId)
  // ...split into target and rest, clamp the index...
  const moved: Task = { ...task, columnId: toColumnId }
  const next = [...target.slice(0, clamped), moved, ...target.slice(clamped)]
  return { ...board, tasks: [...rest, ...next] }
}
```
The returned object shares untouched references (via spread), so unchanged parts stay identical — the basis for React's cheap re-render checks. `handleMoveTask` in `App.tsx` also short-circuits a no-op reorder when a task is dropped on its own slot.

### Derived stats

Stats are not stored — they are recomputed whenever the board (or today's date) changes. `boardStats` walks the tasks once and derives `total`, `inProgress`, `done`, and `overdue`, using `columnIsDone` to tell done columns apart (`src/utils/board.ts`):
```ts
const stats = useMemo(() => boardStats(board, today), [board, today])
```
`BoardHeader` turns that into the header numbers and the progress bar width:
```tsx
const donePercent = stats.total === 0 ? 0 : Math.round((stats.done / stats.total) * 100)
```
The overdue stat is hidden when zero with a conditional render (`{stats.overdue > 0 && (...)}`).

### Search over derived data

`searchTasks` is a pure, case-insensitive filter across title, description, and labels:
```ts
export function searchTasks(tasks: Task[], query: string): Task[] {
  const q = query.trim().toLowerCase()
  if (q === '') return tasks
  return tasks.filter((task) => {
    if (task.title.toLowerCase().includes(q)) return true
    // ...same check for description and labels
  })
}
```
`App.tsx` derives the visible tasks once and hands each column its own slice while keeping the real column count from the unfiltered board:
```tsx
const visibleTasks = useMemo(() => searchTasks(board.tasks, query), [board.tasks, query])
// ...
tasks={tasksInColumn({ ...board, tasks: visibleTasks }, column.id)}
count={tasksInColumn(board, column.id).length}
```

### Due-date logic

All date math in `src/utils/dates.ts` works on `YYYY-MM-DD` keys so strings compare lexicographically (`isBefore` is just `a < b`). Helpers include `todayKey`, `addDaysKey`, `formatShort`, and `isSameKey`. `dueState` in `src/utils/board.ts` turns a date into a display urgency — tasks in done columns are never overdue:
```ts
export function dueState(task: Task, today: string = todayKey(), isDone: boolean = false): DueState {
  if (task.dueDate === null) return 'none'
  if (isDone) return 'none'
  if (isBefore(task.dueDate, today)) return 'overdue'
  // ...within 3 days or today -> 'soon', otherwise 'upcoming'
}
```
`dueLabel` produces human text ("Today", "Tomorrow", `Overdue Aug 3`). The card computes its own "today" with `today.toISOString().slice(0, 10)` rather than receiving it as a prop — a slight inconsistency with `App`'s `todayKey()`, but both produce `YYYY-MM-DD` keys so the comparison stays valid (`src/components/TaskCard/TaskCard.tsx`).

## 4. Architecture and data flow

Data flows in one direction, down through props and back up through callbacks:

- `App.tsx` is the only owner of the board. It renders `BoardHeader`, one `ColumnView` per column, and (conditionally) `TaskForm`.
- Every mutation (add, update, delete, move) happens inside a `setBoard` updater in `App` using a pure function from `src/utils/board.ts`, so components never modify state directly.
- `ColumnView` receives `tasks`, `count`, `dragOver`, and callbacks such as `onMoveTask` and `onAddTask`. It does not know how the board is stored — it only reports intentions.
- `TaskCard` receives a task, `isDone`, and drag/click callbacks; `TaskForm` handles its own draft state and reports a `draft: Task` via `onSave`.
- Styles are co-located as per-component CSS files (`src/components/*/*.css`) plus global tokens in `src/index.css` and layout in `src/App.css`.

This split keeps the business logic in `src/utils/` fully unit-testable in isolation from React, and keeps components small and focused on one job.

## 5. Taking it further — grounded in what the code already does

- **Keyboard-accessible drag.** Drag-and-drop is mouse/touch only right now. A keyboard path (select a card, move with arrow keys, commit with Enter) would extend `handleMoveTask` without touching the board logic, since moves already accept a target column and index.
- **Real-time sync.** The seed board contains a "Realtime sync spike" task about a CRDT-backed sync layer. `useLocalStorageState` is the natural seam to replace with a server/websocket-backed hook of the same shape.
- **Tests.** `src/utils/board.ts` and `src/utils/dates.ts` are pure and ready for unit tests; `moveTask`, `dueState`, and `searchTasks` are the highest-value targets.
- **Accessibility.** `TaskCard` is a `<button>` (good), but the drag affordance and modal focus management (`autoFocus` is set, but focus should return on close) are areas to audit.
- **Form validation.** `TaskForm` only requires a non-empty title (`const valid = title.trim() !== ''`). Adding per-field error messages and date constraints is a natural next step.
