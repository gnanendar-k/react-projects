# Building Counter Playground — from basics to advanced

Counter Playground is a classic first React project: a counter with bounds and a history log. It is small enough to read end-to-end but contains the patterns every React app uses — JSX, components, props, state, events, conditional rendering, and unidirectional data flow. This guide walks through it in four passes: how the app boots, how state drives interaction, how the deeper patterns work, and how the pieces fit together. Every code excerpt below is real, and file paths are relative to the project root.

## 1. Basics — the foundation

### The Vite + React + TypeScript scaffold

`package.json` tells you what the project is and how to run it:

```json
"scripts": {
  "dev": "vite",
  "build": "tsc -b && vite build",
  "lint": "oxlint",
  "preview": "vite preview"
},
"dependencies": {
  "react": "^19.2.8",
  "react-dom": "^19.2.8"
}
```

Only `react` and `react-dom` are runtime dependencies; everything else (`vite`, `typescript`, `oxlint`, `@vitejs/plugin-react`) is a dev tool.

### The HTML entry point

`index.html` is the only HTML file. Vite treats it as the entry point:

```html
<div id="root"></div>
<script type="module" src="/src/main.tsx"></script>
```

The `<title>` in this file is what shows in the browser tab: **Counter Playground**. The empty `<div id="root">` is where React will attach the whole app.

### Bootstrapping React with createRoot

`src/main.tsx` is the true entry point. It imports React's DOM renderer and mounts the app:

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

- `createRoot(...).render(...)` is the modern React 18+ mounting API.
- `<StrictMode>` runs components twice in dev to surface bugs and impure renders; no effect in production builds.
- The `!` non-null assertion tells TypeScript `#root` is present — it is, because `index.html` hard-codes it.

### Your first component: App

`src/App.tsx` is a component: a plain function that returns JSX. It composes the page shell and drops in the counter:

```tsx
function App() {
  return (
    <main className="app">
      <h1 className="app__title">Counter Playground</h1>
      <Counter />
    </main>
  )
}
```

Conventions used throughout the project:

- Components are named in PascalCase (`App`, `Counter`) and default-exported.
- `className` replaces HTML `class` because JSX is JavaScript and `class` is a reserved word.
- Class names follow a BEM-like convention (`app`, `app__title`), keeping CSS scoped per block.

## 2. State and interaction

### useState — the counter's memory

The heart of the app is `src/components/Counter/Counter.tsx`. It owns two pieces of state with the `useState` hook:

```tsx
const [count, setCount] = useState(initialValue)
const [history, setHistory] = useState<number[]>([])
```

- `useState` returns a `[value, setter]` pair: reading `count` shows the current value, and calling `setCount(next)` schedules a re-render with the new value. `history` is typed as `number[]`, a list of the deltas applied so far.
- Because `Counter` is the only component that calls `useState`, it is the single owner of this data — everything else receives values via props.

### Updating state through user events

Buttons call functions that compute the next state. The clamping logic lives in `applyDelta`:

```tsx
function applyDelta(delta: number) {
  const next = Math.min(max, Math.max(min, count + delta))
  if (next === count) return
  setCount(next)
  setHistory((entries) => [...entries, next - count])
}
```

Walk through what this does:

- It clamps the candidate into `[min, max]`; the early return `if (next === count)` skips a wasted re-render when a click would push past a bound.
- `setHistory` uses the **functional update** form `(entries) => ...`, the safe pattern when a new value depends on the previous one.
- History stores `next - count`, the delta actually applied, not the raw button value.

Reset is simpler: put both values back to their starting points.

```tsx
function handleReset() {
  setCount(initialValue)
  setHistory([])
}
```

### Wiring buttons to the handlers

`src/components/Counter/Counter.tsx` passes callbacks and flags down to the controls:

```tsx
<CounterControls
  onIncrement={() => applyDelta(1)}
  onDecrement={() => applyDelta(-1)}
  onIncrementBy={applyDelta}
  onReset={handleReset}
  canIncrement={count < max}
  canDecrement={count > min}
/>
```

`src/components/Counter/CounterControls.tsx` turns those props into buttons:

```tsx
<button type="button" onClick={onDecrement} disabled={!canDecrement}>
  -1
</button>
```

`onClick` receives a function; React calls it when the button is clicked. `disabled={!canDecrement}` is **derived state**: computed on every render from the props that arrive (`count` vs the bounds), never stored separately.

## 3. Deeper patterns

The project is deliberately simple — no context, no reducers, no data fetching — yet it already demonstrates several intermediate patterns worth naming.

### Typed props and default parameters

Every child component declares its props as an exported `interface`, so TypeScript checks every usage at compile time:

```tsx
// src/components/Counter/CounterDisplay.tsx
export interface CounterDisplayProps {
  value: number
  min: number
  max: number
}
```

`CounterProps` makes its three fields optional and the destructuring assigns defaults, so the component is reusable with a different range but sane out of the box:

```tsx
// src/components/Counter/Counter.tsx
export interface CounterProps {
  min?: number
  max?: number
  initialValue?: number
}

function Counter({ min = -10, max = 10, initialValue = 0 }: CounterProps) {
```

### Presentational vs container components

`Counter` holds all state; the three children do not. `CounterDisplay` just renders, and it derives its hints from the props it receives rather than storing them:

```tsx
// src/components/Counter/CounterDisplay.tsx
const atMin = value <= min
const atMax = value >= max
...
{atMin && <p className="counter-display__hint">At minimum</p>}
{atMax && <p className="counter-display__hint">At maximum</p>}
```

The `{atMin && ...}` pattern is conditional rendering: the hint renders only when the condition is truthy. `Counter` and `CounterControls` get the same treatment — state in one place, everything below it presentational.

### Conditional rendering and list keys

`src/components/Counter/CounterHistory.tsx` shows a ternary for the empty-vs-filled UI and `.map` for lists:

```tsx
{entries.length === 0 ? (
  <p className="counter-history__empty">No actions yet</p>
) : (
  <ul className="counter-history__list">
    {entries.map((delta, index) => (
      <li key={index} className="counter-history__entry">
        {delta > 0 ? `+${delta}` : String(delta)}
      </li>
    ))}
  </ul>
)}
```

- The ternary renders a different subtree depending on `entries.length`.
- Lists need a `key` prop so React can track items across re-renders; index works here because the history is an append-only log where items never move or reorder.
- `{delta > 0 ? `+${delta}` : String(delta)}` formats `1` as `+1` but leaves `-5` as-is.

### Accessibility as a built-in habit

The components add small a11y touches without any extra library: `aria-live="polite"` on the value (`src/components/Counter/CounterDisplay.tsx`) so screen readers announce updates, `aria-label="Counter playground"` on the `<section>` (`src/components/Counter/Counter.tsx`), and real `<button>` elements (focusable and keyboard-operable by default, no divs pretending to be buttons).

## 4. Architecture and data flow

### The tree

```
index.html
  -> src/main.tsx            (mount point)
    -> App.tsx               (page shell)
      -> Counter.tsx         (owns state: count, history)
        -> CounterDisplay.tsx    (props: value, min, max)
        -> CounterControls.tsx   (props: callbacks + canIncrement/canDecrement)
        -> CounterHistory.tsx    (props: entries)
```

### One-way data flow

All data flows in one direction: **down as props, up as callbacks**. State lives only in `Counter.tsx`. It passes values down (`value`, `entries`, `min`, `max`) and event handlers down (`onIncrement`, `onReset`, ...). When a child calls a callback prop, the callback runs inside `Counter`, state updates, and React re-renders the subtree with new props. This is the React mental model: the parent owns data, children are pure functions of their props. No two-way binding, no child mutating shared state.

### Styling layers

CSS is split by ownership: `src/index.css` holds the global dark theme (`color-scheme`, `box-sizing`, grid-centered `body`, and `button { font: inherit }` to avoid the browser default font); `src/App.css` styles the `.app` shell and title; `src/components/Counter/counter.css` styles everything inside the counter with BEM-style class names matching the JSX.

## 5. Taking it further

The app is intentionally minimal, so the natural next steps push this same structure further:

- **More complex state** — if updates get harder to reason about, replace the pair of `useState` calls with a `useReducer`; the `applyDelta`/`handleReset` updaters in `Counter.tsx` translate almost one-to-one into reducer actions.
- **Persist the history** — `CounterHistory` receives `entries` as a prop, so the state could be backed by `localStorage` without touching the child.
- **More controls** — `CounterControls` already accepts `onIncrementBy`; a "double" button is just another callback and another disabled flag.
- **Share the range config** — if more components needed `min`/`max`, move them into a context provider, keeping the `CounterProps` defaults as fallbacks.
- **Real data later** — when the app grows, the same container/presentational split is where a data-fetching layer (effects or a data library) would slot in behind the existing props.

The patterns in this small project — typed props, state ownership in one place, derived UI state, presentational children, list keys, and basic a11y — are the same patterns that scale up to full applications.
