# Building Expense Tracker -- from basics to advanced

This document walks through how Expense Tracker is built, from the Vite scaffold up to the state-management patterns, using only the code that actually exists in this repo. Every claim points to a real file. It is written for a developer on a beginner-to-advanced React learning roadmap: the project is deliberately small, so it does not use routers, external state libraries, or data fetching -- and you should read that honesty as a lesson in itself. Start small, then grow.

## 1. Basics -- the foundation

### The entry point: main.tsx

A React app starts somewhere. For Vite projects that is `src/main.tsx`, referenced by the `<script type="module" src="/src/main.tsx">` tag in `index.html`.

```tsx
// src/main.tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

`createRoot` (from `react-dom/client`) takes the `<div id="root"></div>` element from `index.html` and renders the React tree into it. `<StrictMode>` is a dev-only helper that double-invokes render functions and effects so you catch bugs early; it has no effect in production builds.

### The root component: App.tsx

`App` is the first component rendered. Here it does very little besides laying out the page and delegating everything to `ExpenseApp`:

```tsx
// src/App.tsx
function App() {
  return (
    <main className="app">
      <ExpenseApp />
    </main>
  )
}
```

This is the React mental model in miniature: components compose other components, and a component returns JSX that describes what to render. Global styles come from `src/index.css` (CSS custom properties for the palette) and `src/App.css` (the `.app` layout).

### Tooling

`package.json` shows the stack: React 19, TypeScript, and Vite. `npm run dev` starts the Vite dev server, `npm run build` runs `tsc -b && vite build`, and `npm run lint` runs oxlint. The only runtime dependencies are `react` and `react-dom` -- there is no router, no state library, and no CSS framework. Everything else in the app is plain React and TypeScript.

## 2. State and interaction

### The domain model: src/types.ts

Before any UI, the data shape is defined with TypeScript. A useful decision is stored here: amounts are integer **cents**, not dollars-as-floats.

```ts
// src/types.ts
export interface Expense {
  id: string
  description: string
  /** Stored in cents to avoid floating-point money bugs. */
  amount: number
  category: ExpenseCategory
  /** ISO date, e.g. 2026-08-13 */
  date: string
  createdAt: number
}

export type ExpenseInput = Omit<Expense, 'id' | 'createdAt'>
```

`ExpenseInput` is the shape the form produces; `id` and `createdAt` are assigned later when the expense is actually added. Deriving one type from another with `Omit` keeps them in sync.

### A form with controlled inputs

`ExpenseForm` is a textbook controlled form: every input gets its `value` from React state and updates that state on `onChange`, so React is the single source of truth for the fields.

```tsx
// src/components/ExpenseForm/ExpenseForm.tsx
const [description, setDescription] = useState(initial?.description ?? '')
const [amount, setAmount] = useState(initial ? String(initial.amount / 100) : '')

const amountCents = Math.round(parseFloat(amount) * 100)
const canSubmit =
  description.trim().length > 0 && Number.isFinite(amountCents) && amountCents > 0
```

The dollars-to-cents conversion happens on the way in (`Math.round(parseFloat(amount) * 100)`), and `canSubmit` derives the submit-disabled state from the current values -- no separate boolean to keep in sync. Because the form is a component with `key={editingExpense?.id ?? 'new'}` in the parent, React unmounts and remounts it when you switch between "add" and "edit", which resets its local state automatically.

### Lifting state up

The actual expense list lives above the form. `ExpenseApp` owns it and passes data down while receiving events up -- the "lifting state up" pattern.

```tsx
// src/components/ExpenseApp/ExpenseApp.tsx
const [expenses, setExpenses] = useLocalStorageState<Expense[]>('expenses', seedExpenses)
...
function addExpense(input: ExpenseInput) {
  const expense: Expense = { ...input, id: crypto.randomUUID(), createdAt: Date.now() }
  setExpenses((current) => [...current, expense])
}

function updateExpense(id: string, input: ExpenseInput) {
  setExpenses((current) =>
    current.map((expense) => (expense.id === id ? { ...expense, ...input } : expense)),
  )
}
```

Note the immutable updates: a new array is built with spread (`[...current, expense]`) or `map`, never mutated in place. Updates always go through the functional form `(current) => ...` so they compose safely with React's batching.

### Rerendering from state

`ExpenseList` simply maps over whatever array it is given, and `ExpenseRow` renders a single expense with edit/delete buttons that call back up:

```tsx
// src/components/ExpenseList/ExpenseList.tsx
{expenses.map((expense) => (
  <ExpenseRow
    key={expense.id}
    expense={expense}
    onEdit={onEdit}
    onDelete={onDelete}
  />
))}
```

`ExpenseList` also handles the empty state, distinguishing "no expenses yet" from "no expenses match these filters" via the `hasAnyExpenses` prop. Presentational components stay dumb: they receive everything they need as props.

## 3. Deeper patterns

### A custom hook: useLocalStorageState

State normally lives in memory. This app persists it with a small generic custom hook that wraps `useState` and syncs to `localStorage`.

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
    return typeof initialValue === 'function'
      ? (initialValue as () => T)()
      : initialValue
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage unavailable (private mode / quota): fail silently.
    }
  }, [key, value])

  return [value, setValue] as const
}
```

Three ideas are on display. The initializer is **lazy** (a function passed to `useState` runs once), which matters because reading `localStorage` on every render would be wasteful. Reads and writes are wrapped in `try/catch` because `localStorage` can throw (private mode, quota). And `as const` turns the return into a typed `[T, Dispatch]` tuple, exactly mirroring `useState`'s signature.

### Derived data with useMemo

Totals and the sorted view are not stored -- they are recomputed from `expenses` and the filter state. `useMemo` caches the result between renders until a dependency changes.

```tsx
// src/components/ExpenseApp/ExpenseApp.tsx
const monthlyExpenses = useMemo(
  () => expenses.filter((expense) => expense.date.startsWith(month)),
  [expenses, month],
)

const visibleExpenses = useMemo(() => {
  const filtered =
    categoryFilter === 'all'
      ? monthlyExpenses
      : monthlyExpenses.filter((expense) => expense.category === categoryFilter)
  return [...filtered].sort((a, b) => compareExpenses(a, b, sortBy, sortDir))
}, [monthlyExpenses, categoryFilter, sortBy, sortDir])
```

Chaining is visible here too: `visibleExpenses` depends on `monthlyExpenses`, so it only reruns when the month actually changes. The `compareExpenses` helper implements sorting by `date`, `amount`, or `category` with a direction multiplier. `monthTotal` and `categoryTotals` are the same pattern with `reduce` and a `Map`.

### Seeding and keys

`seedExpenses()` returns a fixed sample dataset, so first-time users see a working app. It uses `crypto.randomUUID()` for ids and helper functions like `daysAgoISO` for relative dates. The `key` prop (on `ExpenseRow` items and the form) tells React which list items to reuse, which is why rows must have stable unique ids.

## 4. Architecture and data flow

The whole app is one screen, so the data flow is a single tree rooted at `ExpenseApp`:

```
ExpenseApp  (all state + derived data via useMemo)
  |
  +-- ExpenseHeader     (receives: expenseCount)
  +-- ExpenseForm       (receives: initial, onSubmit, onCancel)
  +-- ExpenseFilters    (receives: month, categoryFilter, sortBy, sortDir + change handlers)
  +-- ExpenseSummary    (receives: month, monthTotal, expenseCount, categoryTotals)
  +-- ExpenseList       (receives: expenses, onEdit, onDelete)
  |     +-- ExpenseRow  (renders one expense, calls onEdit/onDelete)
  +-- MonthOverview     (receives: months, selectedMonth, onSelectMonth)
```

Supporting modules sit outside the components:

- `src/utils/format.ts` -- pure helpers (`formatCurrency`, `formatDate`, `monthLabel`, `isoDate`, `currentMonth`). Note that `formatCurrency` divides cents by 100 before formatting, the only place the cents convention is reversed.
- `src/data/categories.ts` -- static `CATEGORIES` array plus the `CATEGORY_LABELS` lookup record derived from it with `Object.fromEntries`.
- `src/types.ts` -- shared types imported by everything.

The invariants worth noticing:

1. **One state owner.** `ExpenseApp` holds every piece of state; children are pure functions of their props.
2. **Unidirectional flow.** State changes flow down as props, user actions flow up as callbacks (`onEdit={setEditingId}`, `onDelete={deleteExpense}`).
3. **Derived, not duplicated.** The monthly list, totals, category breakdown, and sorted view are all `useMemo` results, never parallel state that could drift.
4. **Data lives outside the UI.** Types, categories, and formatting are plain modules, so they are testable and reusable without a component in sight.

## 5. Taking it further

This project is intentionally small; that is its strength as a learning tool. Honest next steps, in rough roadmap order:

- **Extract more hooks.** `month`, `categoryFilter`, `sortBy`, and `sortDir` are separate `useState` calls in `ExpenseApp`. A `useExpenseFilters` hook following the `useLocalStorageState` pattern would group them, and you could give `useLocalStorageState` a `storage` argument (e.g. `sessionStorage`) to test the generic.
- **Memoize callbacks.** `addExpense`, `updateExpense`, and `deleteExpense` are recreated each render. Wrapping them in `useCallback` becomes worth it once children are wrapped in `React.memo`.
- **Formatting rigor.** `formatCurrency` hardcodes `en-US`/`USD`. A future step is a locale- or settings-driven formatter, and `Intl`-based date handling instead of string slicing (`date.slice(0, 7)` for months).
- **Testing.** There is no test setup today. The pure helpers in `src/utils/format.ts` and `compareExpenses` in `ExpenseApp.tsx` are the easiest first targets for unit tests.
- **Routing and backends.** A single screen needs no router and there is no server to fetch from. When the app grows (a details page, syncing to an API), those are the changes that would arrive first -- and this codebase gives you a clean seam to add them, because data access already lives behind the custom hook and components already communicate by props.
