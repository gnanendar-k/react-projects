# Building Calendar & Events — from basics to advanced

This guide walks through the entire calendar app, from React fundamentals to pure date math, weekly recurrence, conflict detection, drag-and-drop, and persistence. Every section quotes real code with its file path. Roadmap position: hooks and components (basics), then pure functions, derived data, and native browser APIs (advanced) — no state library, router, or date library needed.

1. **Basics** — components, props, JSX, file structure. 2. **State and interaction** — hooks, forms, events. 3. **Deeper patterns** — date math, recurrence, conflict detection, drag-and-drop, localStorage. 4. **Architecture and data flow** — one stateful root with presentational children. 5. **Taking it further** — what is deliberately not here, and how you could extend it.

## 1. Basics — the foundation

The entry point is `src/main.tsx`, which mounts React into the `#root` div from `index.html`:

```tsx
// src/main.tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

The app is a tree of small components under `src/components/`, each in its own folder with a component file, a stylesheet, and a default export: `CalendarHeader`, `MonthView`, `AgendaView`, `EventChip`, `EventForm`.

A typical component receives all data and callbacks through props and renders JSX. `EventChip` is purely presentational — note the `'--event-color'` custom property (cast to `React.CSSProperties`): the accent color lives on the data, not duplicated across style rules:

```tsx
// src/components/EventChip/EventChip.tsx
function EventChip({ occurrence, draggable, onClick, onDragStart }: EventChipProps) {
  const { event } = occurrence
  return (
    <button
      type="button"
      className={`event-chip${event.allDay ? ' event-chip--all-day' : ''}`}
      style={{ '--event-color': event.color } as React.CSSProperties}
      ...
```

The shared domain model lives in `src/types.ts`. Defining it up front makes every other file easier to reason about:

```ts
// src/types.ts
export interface CalendarEvent {
  id: string
  title: string
  date: string          // YYYY-MM-DD, UTC-based
  allDay: boolean
  start: string | null  // "HH:MM", null for all-day
  end: string | null
  color: string
  recurring: boolean
}
```

Why it is built this way: components stay small, each file has one clear job, and dates are stored as plain `YYYY-MM-DD` strings (section 3 explains why).

## 2. State and interaction

The root component `src/App.tsx` holds all mutable state with `useState`. There is no global store — one component owns the data and passes it down:

```tsx
// src/App.tsx
const [viewMode, setViewMode] = useState<ViewMode>('month')
const [events, setEvents] = useLocalStorageState<CalendarEvent[]>('calendar-events', buildSeedEvents)
const [form, setForm] = useState<FormState>({ open: false, occurrence: null, date: today })
const [notice, setNotice] = useState<string | null>(null)
```

Events are stored as a flat `CalendarEvent[]`, but the UI works with *occurrences* — an event paired with a concrete date, so a weekly event appears once per week (`Occurrence` is also in `src/types.ts`). Derived values are computed with `useMemo`:

```tsx
// src/App.tsx
const monthOccurrences = useMemo(
  () => occurrences(events, days[0], days[days.length - 1]),
  [events, days],
)
```

Those occurrences are grouped into a `Map<string, Occurrence[]>` for O(1) lookups in the month grid. Interaction is handled with `useCallback` functions using immutable updates — `handleSave` inserts a new event (id `'new'` becomes `crypto.randomUUID()`) or replaces an existing one with `prev.map(...)`. The modal form (`src/components/EventForm/EventForm.tsx`) is also plain React: each field is a piece of `useState`, and a draft object is built *during render*, so validation always reflects current field values:

```tsx
// src/components/EventForm/EventForm.tsx
const timedInvalid = !allDay && start >= end
const draft: CalendarEvent = { id: existing?.id ?? 'new', ... }
const hasConflict = conflictsWith(events, draft)
const valid = title.trim() !== '' && date !== '' && !timedInvalid
```

The transient notice banner shows a `useEffect` cleanup pattern — a `setTimeout` clears it after 3200ms, and the effect's returned function clears that timer if the notice changes or the component unmounts (`src/App.tsx`).

Why it is built this way: a single state owner avoids prop-drilling and keeps all mutations in one place; `useMemo`/`useCallback` keep recomputation cheap as the event list grows.

## 3. Deeper patterns

### 3.1 Pure date math as a utility module

`src/utils/calendar.ts` is the heart of the app. Every helper is a pure function on `YYYY-MM-DD` strings, using UTC throughout to avoid timezone drift. Dates are never `Date` objects across component boundaries; `toUtcMs` converts to milliseconds only for arithmetic:

```ts
// src/utils/calendar.ts
export function toUtcMs(key: string): number {
  const { year, month, day } = parseDate(key)
  return Date.UTC(year, month - 1, day)
}

export function addDays(key: string, days: number): string {
  return toDateStr(new Date(toUtcMs(key) + days * 86_400_000))
}
```

The month grid is a fixed 42-cell array (6 weeks x 7 days) starting from the week containing the 1st, so the CSS grid (`grid-template-columns: repeat(7, 1fr)` in `src/components/MonthView/month-view.css`) never wraps:

```ts
// src/utils/calendar.ts
export function monthGrid(year: number, month: number): string[] {
  const first = toDateStr(new Date(Date.UTC(year, month - 1, 1)))
  const start = startOfWeek(first)
  return Array.from({ length: 42 }, (_, index) => addDays(start, index))
}
```

Month navigation is integer math, not date mutation: `addMonths` maps `(year, month)` to a 0-based total, adds the delta, and unpacks it (`src/utils/calendar.ts`).

### 3.2 Weekly recurrence and occurrence expansion

`instancesForEvent` turns one event into the concrete dates that fall inside a window. For a recurring event it walks forward week by week from the event's week start, skipping back into the previous month if needed:

```ts
// src/utils/calendar.ts
let cursor = startOfWeek(event.date)
let ms = toUtcMs(cursor)
const dayOffset = new Date(toUtcMs(event.date)).getUTCDay()
while (ms <= toMs) {
  const candidate = addDays(cursor, dayOffset)
  if (toUtcMs(candidate) >= fromMs && toUtcMs(candidate) <= toMs) dates.push(candidate)
  cursor = addDays(cursor, 7)
  ms = toUtcMs(cursor)
}
```

`occurrences(events, from, to)` maps this over every event — all the app needs to render either view. Recurring events are *expanded on demand* rather than stored as separate rows; drag-move edits the series root date via `moveEvent` (`return { ...event, date: newDate }`).

### 3.3 Conflict detection

Two timed events on the same day conflict when their minute ranges intersect. All-day events never conflict (`overlaps` returns `false` if either is all-day), and `conflictsWith` ignores the candidate's own id:

```ts
// src/utils/calendar.ts
export function overlaps(a: CalendarEvent, b: CalendarEvent): boolean {
  if (a.allDay || b.allDay) return false
  const sa = minutesOf(a.start); const ea = minutesOf(a.end)
  const sb = minutesOf(b.start); const eb = minutesOf(b.end)
  if (sa === null || ea === null || sb === null || eb === null) return false
  return sa < eb && sb < ea
}
```

This one function powers both the form warning (`"Overlaps another event on this day. Save anyway?"`) and the drag-move guard in `handleMove`, which rejects a drop and shows the notice `"Move blocked — that day has a time conflict."`.

### 3.4 HTML5 drag-and-drop

There is no drag-and-drop library. `MonthView` sets a JSON payload on `dataTransfer` when a chip drag starts (`setData('text/plain', JSON.stringify({ id: occurrence.event.id, date }))`, `effectAllowed = 'move'`), and each cell is a drop target that parses it:

```tsx
// src/components/MonthView/MonthView.tsx
const handleDrop = (targetDate: string) => (event: React.DragEvent) => {
  event.preventDefault()
  const raw = event.dataTransfer.getData('text/plain')
  if (!raw) return
  try {
    const { id, date } = JSON.parse(raw) as { id: string; date: string }
    onMoveEvent(id, date, targetDate)
  } catch { /* malformed payload */ }
}
```

Cells call `event.preventDefault()` on `onDragOver` so the browser allows the drop, and `onMoveEvent` bubbles up to App's `handleMove`, which validates the target day before committing.

### 3.5 A custom localStorage hook

`src/hooks/useLocalStorageState.ts` is a tiny generic hook that wraps `useState` and mirrors every change to `window.localStorage`. It lazy-initializes from storage and guards every access in `try/catch` so private-mode browsers still work:

```ts
// src/hooks/useLocalStorageState.ts
const [state, setState] = useState<T>(() => {
  try {
    const stored = window.localStorage.getItem(key)
    if (stored !== null) return JSON.parse(stored) as T
  } catch { /* storage unavailable */ }
  return typeof initialValue === 'function' ? (initialValue as () => T)() : initialValue
})
```

A companion `useEffect` writes `JSON.stringify(state)` back to storage whenever `[key, state]` change. Because the initial value can be a function (as in `buildSeedEvents`), seed data is generated once on first load, then skipped once events are already stored.

## 4. Architecture and data flow

The data flow is one-directional and centered on `src/App.tsx`:

```
App (owns: events, year/month, viewMode, form, notice)
  |
  |-- CalendarHeader  (props: year, month, viewMode, callbacks)
  |-- MonthView  |  AgendaView   (props: derived occurrences, callbacks)
  |       |-- EventChip (draggable; emits edit / drag-start)
  |-- EventForm (modal; emits save / delete / close)
```

- **App is the single source of truth.** It holds `events` and all UI state, computes `monthGrid` and `occurrences` with `useMemo`, and passes only what each child needs.
- **Children are controlled.** `MonthView` and `AgendaView` receive derived occurrences plus callbacks; they never mutate events. Changes flow up to `handleSave`, `handleDelete`, or `handleMove`.
- **Dates never become Date objects in components.** The `YYYY-MM-DD` string is the canonical key throughout — grid cells, drag payloads, `Map` keys, and localStorage. Only `src/utils/calendar.ts` deals with `Date`, always in UTC.
- **One-way `viewMode` switch.** App renders `MonthView` or `AgendaView` from the same `monthOccurrences` array, so both views always agree.

## 5. Taking it further

Honest gaps and natural next steps:

- **Recurrence is weekly-only.** `instancesForEvent` only expands a `recurring: boolean` weekly series. Daily/monthly/custom rules would need an RRULE-like model.
- **No timezone handling beyond UTC.** Dates avoid drift by staying UTC, but there is no timezone picker or DST-aware scheduling.
- **No router or server.** Everything is client-side in localStorage; a backend would change `useLocalStorageState` into a data-fetching layer.
- **State is all in one component.** As features grow, `src/App.tsx` is the natural candidate to split into `useReducer` or a `useCalendar` hook.
- **No automated tests.** `src/utils/calendar.ts` is pure and fully unit-testable — a perfect target for a first Vitest/Testing Library suite.
- **Accessibility and UX polish.** Drop targets give no visual affordance (`onDragOver` only calls `preventDefault`); drag-over highlighting, keyboard reordering, and undo would each be a focused exercise.
