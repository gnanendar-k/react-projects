# Building Time Tracker — from basics to advanced

This walkthrough uses the real code in this repo to teach React from the ground up: a minimal mount, components, controlled forms, state, custom hooks, effects and timers, pure time math, and how everything is wired together. Every claim maps to an actual file in `src/`.

## 1. Basics — the foundation

### The entry point

`src/main.tsx` is the smallest possible React bootstrap: it finds the `#root` element from `index.html` and renders `<App />` inside `<StrictMode>`:

```tsx
// src/main.tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

- `createRoot(...)` from `react-dom/client` is how React 18+ attaches to the DOM.
- `<StrictMode>` re-runs effects and renders in development to surface bugs. Dev-only; it does not affect the production bundle.

### Components are functions with props

Every component here is a plain function that takes a typed props interface. `AddTask` declares `AddTaskProps { onAdd: (name: string) => void }` and destructures it as `function AddTask({ onAdd }: AddTaskProps)` (`src/components/AddTask/AddTask.tsx`). The child never knows how a task is created; it only knows it can call `onAdd` with a string — the classic "state down, actions up" pattern.

### Shared data types

The data model lives in one place, `src/types.ts`, imported everywhere:

```ts
// src/types.ts
export interface Task {
  id: string
  name: string
  createdAt: string
  runningSince: string | null
}

export interface TimeEntry {
  id: string
  taskId: string
  startedAt: string
  seconds: number
}
```

Timestamps are ISO strings, and `runningSince: null` means the task is not currently running.

## 2. State and interaction

### A controlled input

`AddTask` keeps its text in local state with `useState`. The input's `value` and `onChange` are bound to that state, so the DOM input is never the source of truth:

```tsx
// src/components/AddTask/AddTask.tsx
const [value, setValue] = useState('')

const handleSubmit = (event: React.FormEvent) => {
  event.preventDefault()
  onAdd(value)
  setValue('')
}
```

`event.preventDefault()` stops the page from reloading on submit. The button is disabled when the trimmed value is empty, and `onAdd` fires before the field resets.

### The toggle interaction

`TaskList` renders one `TaskRow` per task. A row decides between "Start" and "Stop" purely from data and delegates the state change:

```tsx
// src/components/TaskList/TaskList.tsx
const running = task.runningSince !== null
// ...
<button ... onClick={() => onToggle(task.id)}>
  {running ? 'Stop' : 'Start'}
</button>
```

The row never mutates anything. Local state inside `TaskRow` is reserved for editing only (`editing`, `draft`), with Enter to commit, Escape to cancel, and blur to commit via `onKeyDown` and `onBlur` handlers.

### Deriving what to render

`taskSeconds` (in `src/utils/time.ts`) shows the "derive, don't duplicate" rule. It sums stored `TimeEntry.seconds` for a task and adds a live partial for the running interval, all in one pure function:

```ts
// src/utils/time.ts
export function taskSeconds(task: Task, entries: TimeEntry[], now: number): number {
  let total = 0
  for (const entry of entries) {
    if (entry.taskId === task.id) total += entry.seconds
  }
  if (task.runningSince) total += (now - new Date(task.runningSince).getTime()) / 1000
  return Math.floor(total)
}
```

Because everything derives from `tasks`, `entries`, and `now`, the UI is always consistent with the data — no per-row timers are needed.

## 3. Deeper patterns

### A ticking timer via `useEffect`

The whole "live timer" effect lives in `useTimeTracker`. While a task runs it sets a 1-second interval that bumps `now`, and it cleans up when the running task stops or changes:

```tsx
// src/hooks/useTimeTracker.ts
const [now, setNow] = useState(() => Date.now())

useEffect(() => {
  if (!runningId) return
  const id = window.setInterval(() => setNow(Date.now()), 1000)
  return () => window.clearInterval(id)
}, [runningId])
```

Ticking `now` re-renders every consumer (task rows, summary), and only one interval exists regardless of task count. The cleanup plus the `[runningId]` dependency guarantee the interval dies on stop or change — no timer leaks. `useState(() => Date.now())` uses the lazy initializer form: it runs once, not per render.

### Functional updates and committing an interval

When a task stops, `commitTask` writes a finished `TimeEntry` and clears `runningSince`. It uses the functional setter form, so it never depends on a stale value:

```tsx
// src/hooks/useTimeTracker.ts
const commitTask = useCallback((task: Task, endAt: number) => {
  const startedAt = task.runningSince
  if (!startedAt) return
  setEntries((current) => [
    ...current,
    { id: crypto.randomUUID(), taskId: task.id, startedAt, seconds: intervalSeconds(startedAt, endAt) },
  ])
  setTasks((current) =>
    current.map((item) => item.id === task.id ? { ...item, runningSince: null } : item))
}, [setEntries, setTasks])
```

Details worth copying: `crypto.randomUUID()` generates ids without a library; updates are immutable (spread `...current`, `map` over items); and `intervalSeconds` clamps negatives with `Math.max(0, ...)` so a clock skew can never record negative time.

### Persistence with a generic custom hook

`useLocalStorageState` is `useState` plus a JSON round-trip to `localStorage`. It is generic (`<T>`), so it serves both `Task[]` and `TimeEntry[]`:

```ts
// src/hooks/useLocalStorageState.ts
export function useLocalStorageState<T>(key: string, initialValue: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw !== null) return JSON.parse(raw) as T
    } catch {
      // Corrupted or unreadable storage: fall through to the initial value.
    }
    return typeof initialValue === 'function' ? (initialValue as () => T)() : initialValue
  })

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) }
    catch { /* Storage unavailable (private mode / quota): fail silently. */ }
  }, [key, value])

  return [value, setValue] as const
}
```

It is defensive (unparseable JSON on read, failed writes in private mode or quota are swallowed), and `as const` preserves the exact `[value, setValue]` tuple type.

### Time math as pure utilities

All date logic is isolated in `src/utils/time.ts` so components stay about rendering. Weeks start on Monday: `startOfWeek` shifts `Date.getDay()` (Sunday = 0) into a Mon-first index with `(getDay() + 6) % 7`, and `weekTotals` builds an array of seven `DayTotal` objects (label, seconds, `isToday`) and bucket-fills them. For display, `formatClock` always yields zero-padded `hh:mm:ss` (via `String(n).padStart(2, '0')`), while `formatDuration` collapses to human strings like `1h 05m` or `45s`.

### Starting a task when another is running

The rule "only one task runs at a time" is enforced inside `start`: if some other task is running, it is committed first, then the new task is marked running:

```tsx
// src/hooks/useTimeTracker.ts
const start = useCallback((taskId: string) => {
  const timestamp = Date.now()
  const running = tasks.find((task) => task.runningSince !== null)
  if (running && running.id !== taskId) {
    commitTask(running, timestamp)
  }
  setTasks((current) =>
    current.map((task) =>
      task.id === taskId ? { ...task, runningSince: new Date(timestamp).toISOString() } : task))
}, [tasks, commitTask, setTasks])
```

`toggle` simply dispatches to `start` or `stop` based on the task's state. Actions that read state and call other actions are wrapped in `useCallback` so their identities stay stable for consumers and effect dependencies.

## 4. Architecture and data flow

### One source of truth, everything derived

`useTimeTracker` owns all mutable state (tasks, entries, now) and returns a fixed API. `App` subscribes and derives display values with pure functions:

```tsx
// src/App.tsx
const { tasks, entries, now, runningTask, toggle, addTask, renameTask, removeTask } = useTimeTracker()

const running = runningTask ? { startedAt: runningTask.runningSince as string } : null
const today = todaySeconds(entries, now, running)
const days = weekTotals(entries, now, running)
const week = days.reduce((total, day) => total + day.seconds, 0)
```

The flow is: `useTimeTracker` (state + actions) -> `App` (derives today/week/days, renders layout) -> `AddTask` (calls `onAdd`), `TaskList`/`TaskRow` (calls `onToggle`/`onRename`/`onRemove`), and `SummaryBar` (purely presentational).

### Presentational components stay dumb

`SummaryBar` receives `todaySeconds`, `weekSeconds`, and the seven `days` and renders the chart; even scaling is local derived math:

```tsx
// src/components/SummaryBar/SummaryBar.tsx
const max = Math.max(...days.map((day) => day.seconds), 1)
// ...
style={{ height: `${Math.max((day.seconds / max) * 100, day.seconds > 0 ? 4 : 1)}%` }}
```

It holds no state and calls no callbacks — trivially testable and reusable.

### Styling conventions

- Theme is defined once as CSS custom properties in `src/index.css`, with a dark palette via `@media (prefers-color-scheme: dark)`.
- Layout lives in `src/App.css` (full-height flex column, two-column grid, single-column under `52rem`).
- Each component owns a colocated CSS file with BEM-style class names, e.g. `task-row__toggle--stop` in `src/components/TaskList/task-list.css`.

## 5. Taking it further

Ideas that follow naturally from this codebase (none are implemented here, so verify before adopting):

- Extract a reducer: `commitTask` touches both `entries` and `tasks`. A `useReducer` centralizing actions like `START`, `STOP`, `ADD` would make those transitions single points of truth.
- Trust the timestamps: the 1-second `setInterval` can drift, but durations derive from stored ISO timestamps, so stopping stays exact even if a tab is throttled.
- Cross-day running tasks: `todaySeconds` only counts a running task that started today; decide whether a long-running task crossing midnight should split into a new entry.
- Timezone handling: `startOfDay`/`startOfWeek` use local time. If users span timezones, move to UTC bucketing or store the timezone per entry.
- Test the pure layer: `src/utils/time.ts` and the action logic have no DOM dependency worth mocking, making them the natural target for unit tests.
