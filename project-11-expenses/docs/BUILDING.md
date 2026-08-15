# Building Expense Tracker — from basics to advanced

This walkthrough explains how `project-11-expenses` (page title "Expense Tracker") is built, using only the real code in this repo. It is arranged as a beginner-to-advanced React roadmap: entry point and JSX, then state and forms, then derived data, filtering, charts, and persistence, and finally how it all fits together. Every claim points at an actual file; code excerpts are trimmed with "..." where needed.

Tooling (from `package.json`): Vite 8, React 19, TypeScript, oxlint. There are no other runtime dependencies — no router, no state library, no chart library.

## 1. Basics — the foundation

Vite loads `index.html`, which contains an empty `<div id="root">` and loads `/src/main.tsx` as a module (`index.html:11`). `src/main.tsx` mounts the app with the React 19 API:

```tsx
import { createRoot } from 'react-dom/client'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

`StrictMode` double-invokes renderers and effects in development to surface bugs. Components are plain functions returning JSX, with class names following a `block__element--modifier` convention (`app`, `app__header`, ...) in `src/App.tsx`. Each component lives in its own folder with a co-located CSS file, e.g. `src/components/ExpenseList/ExpenseList.tsx` plus `expense-list.css`. Props are declared with `interface` and destructured so the compiler checks every usage — see `FiltersProps` in `src/components/Filters/Filters.tsx`, which includes `search: string` and callbacks like `onSearchChange: (value: string) => void`.

Shared domain types live in `src/types.ts`: an `Expense` has `id`, `description`, `amount` (integer cents), a `category` from the union type `CategoryId`, and a date key. `ExpenseDraft` is the same data without the `id` — the shape the form produces. `MonthKey` is a plain string like `"2026-08"`.

## 2. State and interaction

### Controlled inputs and local state

`ExpenseForm` keeps its own UI state with `useState` and passes both `value` and `onChange` to each input — the classic controlled-component pattern. The amount is kept as a string and converted to cents only on submit (`src/components/ExpenseForm/ExpenseForm.tsx`):

```tsx
const [description, setDescription] = useState(editing?.description ?? '')
const [amount, setAmount] = useState(editing ? (editing.amount / 100).toFixed(2) : '')
```

### Validation without the browser

The form uses `noValidate` and does its own checks, producing a single error message shown near the submit button (`ExpenseForm.tsx:21`):

```tsx
const parsed = parseAmountInput(amount)
if (description.trim() === '') {
  setError('Please enter a description.')
  return
}
if (parsed === null) {
  setError('Please enter a valid amount like 12.50.')
  return
}
```

`parseAmountInput` (`src/utils/money.ts`) normalizes commas to dots, enforces a `12.34` regex, and converts to integer cents — `parseAmountInput('12.50')` returns `1250`. Storing cents as integers avoids floating-point rounding in sums.

### Lifting state up: props down, callbacks up

`ExpenseForm` never touches the expense list. It calls the `onSubmit` prop with a draft, and `App` decides whether to add or update (`src/App.tsx:73`):

```tsx
const handleSubmit = (draft: ExpenseDraft) => {
  if (editing) {
    update(editing.id, draft)
  } else {
    add(draft)
  }
  setEditingId(null)
}
```

The `key={editing?.id ?? 'new'}` prop on `ExpenseForm` (App.tsx:101) remounts the form whenever you switch between add and edit mode, which is why the initial `useState(editing?.description ?? '')` values are re-evaluated.

### The edit flow

`App` tracks `editingId` and derives the expense being edited (`src/App.tsx:19`):

```tsx
const [editingId, setEditingId] = useState<string | null>(null)
const editing = editingId ? expenses.find((expense) => expense.id === editingId) ?? null : null
```

`ExpenseList` highlights the edited row and wires Edit/Delete buttons to `onEdit` / `onDelete` callbacks (`src/components/ExpenseList/ExpenseList.tsx:61`).

## 3. Deeper patterns

### Rendering lists with keys

Lists are rendered with `.map` and a `key` so React can reconcile rows efficiently. From `ExpenseList.tsx:34`:

```tsx
{expenses.map((expense) => {
  const category = categoryById(expense.category)
  return (
    <tr
      key={expense.id}
      className={expense.id === editingId ? 'expense-list__row--editing' : undefined}
    >
```

The list shows an empty state before the table (`ExpenseList.tsx:17`) and a `<tfoot>` totals row computed by a local `reduce`.

### Derived data with useMemo

`App` derives everything else from raw state with `useMemo`, so the work runs only when its inputs change. Expenses are sorted once, newest first (`src/App.tsx:23`):

```tsx
const sorted = useMemo(
  () => [...expenses].sort((a, b) => b.date.localeCompare(a.date)),
  [expenses],
)
```

The `[...expenses]` copy matters: `sort` mutates, and mutating the state array in place would break React's render model.

### Pure aggregation utilities

`src/utils/stats.ts` is pure functions over `Expense[]`, with no React in sight. `byCategory` aggregates with a `Map`, computes each category's share, and sorts by amount descending (`stats.ts:15`):

```tsx
export function byCategory(expenses: Expense[]): CategoryTotal[] {
  const totals = new Map<string, { amount: number; count: number }>()
  for (const expense of expenses) {
    const entry = totals.get(expense.category) ?? { amount: 0, count: 0 }
    entry.amount += expense.amount
    entry.count += 1
    totals.set(expense.category, entry)
  }
  ...
}
```

`sumExpenses` is a one-line `reduce` (stats.ts:4), and `monthTotals(expenses, keys = lastMonthsKeys(6))` fills a 6-month array so months with no spending still show a zero bar.

### Chained filtering

Filtering happens in two stages so the month bar chart reflects category + search but not the month filter. First `facetFiltered` applies category and search (`src/App.tsx:34`):

```tsx
sorted.filter(
  (expense) =>
    (categoryFilter === '' || expense.category === categoryFilter) &&
    (search === '' || expense.description.toLowerCase().includes(search.toLowerCase())),
)
```

Then `filtered` applies the month filter on top (App.tsx:44). The available month options are derived into a unique, descending list (App.tsx:28). The list, summary cards, and donut consume `filtered`, while the bar chart consumes `facetFiltered`.

### Date keys instead of Date objects

Dates are stored as string keys — `toDateKey` returns `YYYY-MM-DD`, `toMonthKey` returns `YYYY-MM` (`src/utils/date.ts`). Keys sort lexicographically in time order, so `b.date.localeCompare(a.date)` sorts without parsing, and `monthOfDateKey(key)` simply does `dateKey.slice(0, 7)`; month math never touches real calendar objects.

### Persistence with a generic hook

`useLocalStorageState` hydrates state from `localStorage` lazily and writes it back with `useEffect` (`src/hooks/useLocalStorageState.ts`):

```tsx
const [value, setValue] = useState<T>(() => {
  try {
    const raw = localStorage.getItem(key)
    if (raw !== null) return JSON.parse(raw) as T
  } catch { ... }
  return typeof initialValue === 'function'
    ? (initialValue as () => T)()
    : initialValue
})
```

Both `try/catch` blocks are deliberate: a corrupted value or a blocked write (private mode, quota) must not crash the app. `useExpenses` uses it with a lazy initializer so demo data is only generated when nothing is stored yet (`src/hooks/useExpenses.ts:55`):

```tsx
const [expenses, setExpenses] = useLocalStorageState<Expense[]>('expenses', seedExpenses)
```

CRUD operations use the functional updater form of `setExpenses` (`add` at useExpenses.ts:57), generate ids with `crypto.randomUUID()`, and are wrapped in `useCallback` so their identities stay stable.

### Charts from raw SVG

Both charts are hand-rolled SVG, not a library. The donut in `CategoryDonut` computes each slice as an arc of `2 * Math.PI * RADIUS` and draws it with `stroke-dasharray` plus a running `stroke-dashoffset` (`src/components/Charts/CategoryDonut.tsx:27`):

```tsx
const length = total.share * CIRCUMFERENCE
<circle ... strokeDasharray={`${length} ${CIRCUMFERENCE - length}`}
  strokeDashoffset={-offset} />
```

`MonthlyBars` scales each bar against the maximum and makes bars clickable via the `onSelectMonth` callback (`src/components/Charts/MonthlyBars.tsx:50`). Back in `App`, clicking the same bar again toggles the filter off (App.tsx:145).

## 4. Architecture and data flow

```
src/
  main.tsx                     mounts <App /> in StrictMode
  App.tsx                      owns state, derives everything, composes UI
  types.ts                     Expense, ExpenseDraft, CategoryId, MonthKey
  data/categories.ts           category labels + colors, categoryById lookup
  hooks/                       useExpenses, useLocalStorageState
  utils/                       stats, money, date (pure, no React)
  components/                  ExpenseForm, ExpenseList, Filters,
                               SummaryCards, Charts (CategoryDonut, MonthlyBars)
```

Everything flows from `App`. It holds the source of truth (expenses) plus all filter and UI state; every number and list shown anywhere is derived from that state and passed down as props; every change comes back up as a callback. There is no global store, router, or context — if you need to know where data lives, the answer is always `App` and `useExpenses`.

This one-way flow is what makes the filtering pipeline (App.tsx:23-71) readable as a sequence: sort, collect months, facet-filter, month-filter, then feed the results into `SummaryCards`, `CategoryDonut`, and `ExpenseList`.

The utility layer is deliberately dumb: `stats.ts`, `money.ts`, and `date.ts` are pure functions over plain values, doing no rendering. The same functions serve the form (`parseAmountInput`), the list (`formatCurrency`), the charts (`byCategory`, `monthTotals`), and the summary cards — and they would be trivial to unit test.

## 5. Taking it further

This project deliberately stops short of several things you will meet later on the roadmap. Be honest about what is and is not here:

- No router — there is exactly one screen. Multi-page navigation would come from a library like `react-router`.
- No global state manager or Context — `App` props cover everything. `useContext` would become useful if editing/filter state needed to live far from the components that consume it.
- No backend — data lives only in `localStorage` and is lost across browsers/machines. Adding persistence would mean replacing `useExpenses` with a data-fetching layer.
- No CSS framework, no chart library, no test suite — layout is hand-written CSS and the charts are raw SVG.

Natural next steps that fit the existing shape: add a monthly budget and color the summary delta against it (`SummaryCards` already receives `deltaPercent`); wrap the filter chain in a `useFilters` hook; undo/redo, since the functional updater pattern in `useExpenses` is a small undo history away; unit tests for `src/utils/*`, the easiest code to pin down; real import/export of the expenses array instead of seeded demo data.

The strength of this codebase is that each concept maps to one small, named file: state in `App`, persistence in `useLocalStorageState`, logic in `src/utils`, presentation in `src/components`. Keep that split as you extend it and the app will stay easy to reason about.
