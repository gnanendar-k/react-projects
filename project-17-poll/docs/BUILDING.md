# Building Poll App — from basics to advanced

This tutorial walks through Poll App as it exists in this repo, moving from beginner topics (components, JSX, props) to advanced ones (custom hooks, pure utility functions, localStorage persistence, and a ticking clock). Every claim maps to a real file, and every excerpt is the real code.

Stack: React 19 + TypeScript + Vite (`package.json`).

## 1. Basics — the foundation

### The entry point

`src/main.tsx` is the smallest React program in the repo: it creates a root and renders `<App />` inside `<StrictMode>`, which double-invokes renders in development to surface bugs:

```tsx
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

`index.html` provides the mounting point (`<div id="root">`) and the page title, "Poll App".

### A component is a function that returns JSX

`src/components/PollCard/PollCard.tsx` is the workhorse. A component is a function that takes props and returns JSX, with props declared in a typed interface:

```tsx
interface PollCardProps {
  poll: Poll
  now: number
  onVote: (pollId: string, optionId: string) => void
  ...
}

function PollCard({ poll, now, onVote, onClose, onReopen, onDelete }: PollCardProps) {
  const open = pollIsOpen(poll, now)
  ...
}
```

It maps over `poll.options` to render one row per option, and conditionally renders a `<button>` (clickable while open) or a plain `<div>` (once closed) — the same `content` fragment is reused in both branches, which is why it is hoisted into a variable above the `return`.

Styling uses plain CSS: each component imports its own stylesheet (e.g. `import './poll-card.css'`), and the app theme lives in CSS variables in `src/index.css`, including a dark-mode override via `@media (prefers-color-scheme: dark)`.

## 2. State and interaction

### Form state with useState

`src/components/CreatePollForm/CreatePollForm.tsx` manages local state: the question text, a list of option strings, the chosen duration, and a `touched` flag that controls when validation errors appear:

```tsx
const [question, setQuestion] = useState('')
const [options, setOptions] = useState<string[]>(['', ''])
const [duration, setDuration] = useState('60')
const [touched, setTouched] = useState(false)
```

Validation is *derived*, not stored — errors are computed on every render, and `touched` decides whether they are shown yet. Adding and removing options is done immutably — build a new array and pass it to the setter:

```tsx
const updateOption = useCallback((index: number, value: string) => {
  setOptions((current) => current.map((text, i) => (i === index ? value : text)))
}, [])

const removeOption = useCallback((index: number) => {
  if (options.length <= MIN_OPTIONS) return
  setOptions((current) => current.filter((_, i) => i !== index))
}, [options.length])
```

### Lifting state up

The form is controlled by `App` (`src/App.tsx`): the header button sets `formOpen` to `true`, which mounts the modal, and `handleCreate` — a `useCallback` that calls `addPoll(question, optionTexts, closesAt)` then `setFormOpen(false)` — unmounts it after a successful create. The overlay closes when the backdrop is clicked but not the form itself, thanks to `event.stopPropagation()` in `CreatePollForm`; the form is made accessible with `role="dialog"`, `aria-modal`, and an `aria-label`.

## 3. Deeper patterns

### Pure logic in `src/utils/poll.ts`

The domain rules are extracted into pure functions — no hooks, no side effects, same input always gives the same output. This is the most testable pattern in the app. `vote` checks three guard conditions and returns the *same reference* (`poll`) when nothing changes:

```ts
export function vote(poll: Poll, optionId: string, now: number): Poll {
  if (!pollIsOpen(poll, now)) return poll
  if (poll.votedOptionId === optionId) return poll
  if (!poll.options.some((option) => option.id === optionId)) return poll

  const votes = { ...poll.votes }
  if (poll.votedOptionId) {
    const previous = votes[poll.votedOptionId] ?? 0
    votes[poll.votedOptionId] = Math.max(0, previous - 1)
    ...
  }
  votes[optionId] = (votes[optionId] ?? 0) + 1

  return { ...poll, votes, votedOptionId: optionId }
}
```

A "switch your vote" rule emerges from simple arithmetic: decrement the previous option, delete it at zero, increment the new one. Counts live in a `Record<string, number>` keyed by option id. Percentages are also pure, with a total-zero guard and a single rounding (`optionPercent`), and `leaderOptionIds` returns every option tied for the max — both are used by `PollCard` to render the result bars and leader highlight.

### A generic persistence hook: `useLocalStorageState`

`src/hooks/useLocalStorageState.ts` wraps `useState` and synchronizes the value to `localStorage`. It reads stored data inside a lazy initializer (so it only runs once) and writes on every change via `useEffect`:

```tsx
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
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage unavailable (private mode / quota): fail silently.
    }
  }, [key, value])
  return [value, setValue] as const
}
```

The `as const` return type means callers destructure it exactly like `useState`. Both read and write are wrapped in `try/catch` so a corrupted or unavailable store never crashes the app.

### A ticking clock with setInterval + useEffect

`src/hooks/usePolls.ts` owns the app state. It keeps a `now` timestamp that updates once per second — but only while some poll has a future deadline:

```tsx
const hasDeadline = polls.some(
  (poll) => poll.closesAt !== null && new Date(poll.closesAt).getTime() > now,
)

useEffect(() => {
  if (!hasDeadline) return
  const id = window.setInterval(() => setNow(Date.now()), 1000)
  return () => window.clearInterval(id)
}, [hasDeadline])
```

Because `setNow(Date.now())` produces a new `now` each second, `App` re-renders, `PollCard` recomputes `open` and `remaining`, and the countdown text ("Closes in 5m 30s") updates.

### Actions as `useCallback` closures

Every mutation uses a functional update (`setPolls((current) => ...)`) so callbacks never capture stale polls. New ids come from `crypto.randomUUID()`, and validation is repeated before committing. Note the `closesAt` semantics: `null` means "never closes", otherwise an ISO timestamp:

```tsx
const addPoll = useCallback((question: string, optionTexts: string[], closesAt: string | null) => {
  const trimmedOptions = optionTexts.map((text) => text.trim()).filter((text) => text !== '')
  if (question.trim() === '' || trimmedOptions.length < 2) return
  setPolls((current) => [...current, {
    id: crypto.randomUUID(),
    ...
    createdAt: new Date().toISOString(),
    closesAt,
    votedOptionId: null,
  }])
}, [setPolls])
```

### Types as the contract

`src/types.ts` defines the shapes everything else imports: options are `{ id, text }` records, votes are a map from option id to count, and a poll tracks the caller's choice with `votedOptionId` — plus `createdAt` and `closesAt: string | null` for the deadline logic:

```ts
export interface Poll {
  id: string
  question: string
  options: PollOption[]
  votes: Record<string, number>
  createdAt: string
  closesAt: string | null
  votedOptionId: string | null
}
```

`src/data/seed.ts` builds four starter polls with a helper, including one with `closesInMinutes: -20` (already closed) and one with `null` (never closes), so both UI sections show something on first load. Because seeds use `Date.now()`, the countdowns are always live when you start the app.

## 4. Architecture and data flow

The app follows a simple one-way data flow:

- `usePolls` (`src/hooks/usePolls.ts`) is the single source of truth. It returns `{ polls, now, addPoll, castVote, closePoll, reopenPoll, removePoll }`.
- `App` (`src/App.tsx`) consumes it, derives the two lists with pure sorters, and passes callbacks down:

```tsx
const openPolls = sortOpenPolls(polls, now)
const closedPolls = sortClosedPolls(polls, now)
```

- `PollCard` is presentational: it receives `poll`, `now`, and four callback props, and never touches state itself. `CreatePollForm` reports its data upward through `onCreate`.

```
main.tsx
  -> App.tsx
       -> usePolls (state + actions)
       -> sortOpenPolls / sortClosedPolls (utils/poll.ts)
       -> PollCard xN (presentational, calls back)
       -> CreatePollForm (local form state, calls back)
```

This split is why the pieces stay small: rules live in `utils/poll.ts`, state lives in `usePolls`, and components only render and wire events. Open polls sort by soonest deadline (`sortOpenPolls`); closed polls sort by newest `createdAt` (`sortClosedPolls`). Neither is stored state — both are derived on every render.

## 5. Taking it further

The patterns here are the real stepping stones to larger React apps:

- Extract `vote`, `optionPercent`, or `leaderOptionIds` into unit tests — they are pure and have no DOM dependencies.
- Generalize `useLocalStorageState` (e.g. cross-tab sync via the `storage` event) or split `usePolls` into a `useNow` clock hook and a `usePolls` data hook.
- The `Poll` type is a natural anchor for a reducer (`useReducer`) if the actions ever grow beyond five.
- There is currently no routing, server, or global state library (no React Router, no Redux/Zustand). The honest roadmap lesson: state *can* live entirely in one custom hook plus localStorage at this size — reach for heavier tools when data must move between users, not before.
