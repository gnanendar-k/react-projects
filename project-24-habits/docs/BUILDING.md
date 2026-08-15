# Building Habit Tracker — from basics to advanced

This project is a small but complete habit tracker: add habits, tick them off day by day, and watch streaks and a GitHub-style heatmap grow. It uses only two runtime dependencies (`react`, `react-dom` — see `package.json`) yet exercises patterns found in real apps: typed state, custom hooks, localStorage persistence, pure derived logic, and rendering generated data. Reading it top to bottom covers: how the app boots (`index.html`, `src/main.tsx`); components, props, and one-way data flow; `useState`, controlled forms, and a custom hook; and deeper patterns like streak math, heatmap grid geometry, and seeded data.

## 1. Basics — the foundation

### 1.1 The entry point

`index.html` provides the mount node `<div id="root">` and loads `/src/main.tsx` as a module. `src/main.tsx` is the real JavaScript start — it finds `#root` and renders `<App />` inside `<StrictMode>`, which double-invokes render functions in development to surface bugs:

```tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

`package.json` scripts tell you how the project is run: `dev` (vite), `build` (`tsc -b && vite build`), `lint` (`oxlint`), `preview`.

### 1.2 The root component and one-way data flow

Everything renders from `src/App.tsx`: a header with the title and `StatsBar`, a main area with the `Heatmap` and a grid of `HabitCard`s, plus a conditional `HabitForm`. The simplest example of props is `StatsBar`, a pure presentational component taking a `SummaryStats` object:

```tsx
function StatsBar({ stats }: StatsBarProps) {
  return (
    <div className="stats-bar">
      <span className="stats-bar__item">
        <strong>{stats.habitCount}</strong> habits tracked
```

The pattern to internalize: data lives at the top, is passed **down** as props, and changes propagate **up** through callbacks. No global store here — plain props and callbacks are enough at this scale.

### 1.3 Shared types

`src/types.ts` defines the domain model:

```ts
export interface Habit {
  id: string
  name: string
  color: string
}
/** Completed date keys (YYYY-MM-DD) per habit id. */
export type History = Record<string, string[]>
export interface BoardState {
  habits: Habit[]
  history: History
}
```

Note the convention: dates are stored as `YYYY-MM-DD` **string keys**, not `Date` objects. That choice makes comparisons, lookups, and `localStorage` serialization trivial.

## 2. State and interaction

### 2.1 Two pieces of state in App

`App.tsx` holds the whole board (habits + history) and a small `FormState` describing whether the create/edit modal is open and which habit it targets:

```tsx
const [board, setBoard] = useLocalStorageState<BoardState>('habit-tracker', buildSeedState)
const [form, setForm] = useState<FormState>({ open: false, habit: null })
```

The first line is already a custom hook (see 3.5); the second is plain `useState`.

### 2.2 Controlled form

`HabitForm.tsx` owns local UI state for the name input and selected color, seeded from the habit being edited:

```tsx
const [name, setName] = useState(habit?.name ?? '')
const [color, setColor] = useState(habit?.color ?? HABIT_COLORS[0])
const valid = name.trim() !== ''
```

This is the *controlled component* pattern: the input's `value` comes from state and `onChange` writes it back. The submit button is disabled while `valid` is false.

### 2.3 Mutations go through callbacks in App

The modal never touches the board directly; it calls `onSave`, `onDelete`, and `onClose` props. Creation uses `crypto.randomUUID()` for the new id, and edits replace the matching habit in place:

```tsx
if (draft.id === 'new') {
  const habit: Habit = { ...draft, id: crypto.randomUUID() }
  return { habits: [...prev.habits, habit], history: prev.history }
}
return {
  habits: prev.habits.map((habit) => (habit.id === draft.id ? draft : habit)),
  history: prev.history,
}
```

`setBoard` uses the functional-updater form (`prev => ...`): the update reads previous state and returns a new object, so concurrent updates are safe.

## 3. Deeper patterns

### 3.1 Immutable history updates

All history mutation lives in `src/utils/habits.ts`, and every function returns a new object. Toggling a day on or off is the core example:

```ts
export function toggleCompletion(history: History, habitId: string, date: string): History {
  const current = history[habitId] ?? []
  if (isCompleted(history, habitId, date)) {
    return { ...history, [habitId]: current.filter((item) => item !== date) }
  }
  return { ...history, [habitId]: [...current, date].sort() }
}
```

The `...history` spread copies the outer record while only the changed habit's array is replaced — a cheap, readable immutability pattern.

### 3.2 Streak computation

`currentStreak` walks backward from today (or yesterday if today is not yet done), counting consecutive completed days:

```ts
export function currentStreak(history: History, habitId: string, today: string = todayKey()): number {
  let cursor = isCompleted(history, habitId, today) ? today : addDaysKey(today, -1)
  let streak = 0
  while (isCompleted(history, habitId, cursor)) {
    streak += 1
    cursor = addDaysKey(cursor, -1)
  }
  return streak
}
```

`longestStreak` sorts the completion dates and counts runs by checking whether each date equals the previous one plus a day (`addDaysKey(prev, 1) === date`). Because dates are `YYYY-MM-DD` strings, string comparison is chronological — streak logic becomes pure string math, no `Date` juggling.

### 3.3 GitHub-style heatmap grid math

The heatmap is the visual centerpiece (`src/components/Heatmap/Heatmap.tsx`); the heavy lifting is in `src/utils/habits.ts`. `heatmapGrid(today, weeks)` builds columns of exactly 7 rows (Sun..Sat) starting on a Sunday and always ending on today's weekday, padding leading and trailing cells with `null`:

```ts
const dates = heatmapDates(today, weeks)
const lead = weekdayOf(dates[0])
const totalCells = Math.ceil((dates.length + lead) / 7) * 7
const padded: (string | null)[] = [
  ...Array(lead).fill(null), ...dates,
  ...Array(totalCells - lead - dates.length).fill(null),
]
for (let index = 0; index < padded.length; index += 7) {
  columns.push(padded.slice(index, index + 7))
}
```

`dailyCounts` counts how many habits were completed on each date in the window, and `levelForCount` buckets that count into 5 intensity levels (0 for 0, 1 for 1–2, 2 for 3–4, 3 for 5–6, 4 for 7+). `Heatmap.tsx` renders each column as a CSS grid of 7 rows, applying `heatmap__cell--level-N` classes (styled in `src/components/Heatmap/heatmap.css`) and outlines today's cell with `heatmap__cell--today`.

### 3.4 Deterministic seeded data

`src/data/seed.ts` provides a demo board via a `mulberry32` PRNG — a tiny seedable random generator — so the demo data is identical on every machine. `buildSeedState()` seeds it with 42, runs it once per habit over the last 120 days (62% completion probability per day), then force-completes the last 10 days for the Exercise habit so the app ships with a visible live streak:

```ts
const exercise = history['h-exercise'].filter((date) => date <= addDaysKey(today, -10))
for (let back = 9; back >= 0; back -= 1) exercise.push(addDaysKey(today, -back))
history['h-exercise'] = exercise
```

Determinism matters for demos and screenshots: the same seed always produces the same history.

### 3.5 localStorage persistence via a custom hook

`src/hooks/useLocalStorageState.ts` combines two concerns: reading initial state lazily (inside the `useState` initializer, so it runs once) and writing every change back with `useEffect`:

```ts
const [state, setState] = useState<T>(() => {
  try {
    const stored = window.localStorage.getItem(key)
    if (stored !== null) return JSON.parse(stored) as T
  } catch { /* storage unavailable */ }
  return typeof initialValue === 'function' ? (initialValue as () => T)() : initialValue
})
useEffect(() => {
  try { window.localStorage.setItem(key, JSON.stringify(state)) }
  catch { /* storage unavailable */ }
}, [key, state])
```

The lazy initializer accepts a *function* initial value — which is how `App.tsx` passes `buildSeedState`: seeded data is only generated if nothing is stored yet. The try/catch guards make storage problems (private mode, full quota) non-fatal.

## 4. Architecture and data flow

### 4.1 State lives high, derived data is computed

`App.tsx` holds the two source-of-truth states (`board`, `form`). Everything the UI shows is *derived* from `board` with `useMemo`, so recomputation happens only when its inputs change:

```tsx
const today = useMemo(todayKey, [])
const stats = useMemo(
  () => summaryStats(board.history, board.habits.map((habit) => habit.id), today),
  [board.history, board.habits, today],
)
const grid = useMemo(() => heatmapGrid(today, HEATMAP_WEEKS), [today])
```

### 4.2 One-way flow

```
App (state owner: board, form)
 |-- derives: stats, grid, counts, weeks (useMemo)
 |-- passes props down to StatsBar, Heatmap, HabitCard x N, HabitForm
 `-- handlers in App mutate board via pure utils (habits.ts) -> new state -> re-render
```

No component mutates state outside `App`. Handlers like `handleToggle`, `handleSave`, and `handleDelete` are passed down as callbacks; `useCallback` keeps their identities stable so child re-renders are minimized.

The `src/` layout itself teaches organization: `components/<Name>/` holds one folder per component (tsx + css), `utils/` holds pure, framework-free logic (`dates.ts`, `habits.ts`), `hooks/` holds reusable stateful behavior (`useLocalStorageState`), and `data/` holds initialization (`seed.ts`). The rule: components render, `utils/` computes, hooks persist.

## 5. Taking it further

Be honest about what this project does **not** do, and use those gaps as next exercises:

- **No routing.** Single screen. Add `react-router` for a detail page per habit or a settings view.
- **No state library.** Props + callbacks suffice at this scale. When state grows, consider `useReducer` or `useContext`.
- **No tests.** No test script in `package.json`, but the pure functions in `src/utils/` (`toggleCompletion`, `currentStreak`, `heatmapGrid`) are perfect candidates for unit tests with Vitest.
- **Today-only interaction.** History is only toggleable for today. Extending `Heatmap` so past days can be clicked and edited would exercise a richer interaction model.
- **Stored data can age.** `localStorage` means no backend and no cross-device sync; a small API or `IndexedDB` export/import is a natural next step.
