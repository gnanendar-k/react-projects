# Counter Playground

A small React + TypeScript app that demonstrates state management, component composition, and props-driven UI through a counter that clamps between min/max bounds and logs every step as a history entry.

## Features

- Increment and decrement by 1, plus step buttons for +5 and -5 (`src/components/Counter/CounterControls.tsx`)
- Value is clamped to a configurable `min`/`max` range (defaults: -10 to 10) in `src/components/Counter/Counter.tsx`
- Buttons disable automatically at the range bounds (`disabled={!canIncrement}` / `disabled={!canDecrement}`)
- Reset returns the counter to its `initialValue` and clears the history
- History panel shows every applied delta (e.g. `+1`, `-5`) with an empty state (`src/components/Counter/CounterHistory.tsx`)
- Accessibility touches: `aria-live="polite"` on the value, `aria-label` on the counter section, and real `<button>` elements
- Dark UI styled with scoped CSS files (`src/components/Counter/counter.css`, `src/index.css`, `src/App.css`)

## Run it

```
npm install
npm run dev
```

Other scripts from `package.json`:

- `npm run build` — `tsc -b && vite build`
- `npm run preview` — preview the production build
- `npm run lint` — `oxlint`

## Key files

| Path | What it does |
| --- | --- |
| `src/main.tsx` | Mounts the React tree: `createRoot` + `<StrictMode>` into `#root` |
| `src/App.tsx` | Top-level component; renders the page title and the `<Counter />` |
| `src/components/Counter/Counter.tsx` | Owns all state (`count`, `history`); implements clamping, delta updates, and reset |
| `src/components/Counter/CounterControls.tsx` | Presentational button row; receives callbacks and `canIncrement`/`canDecrement` flags as props |
| `src/components/Counter/CounterDisplay.tsx` | Shows the range, the value, and an "At minimum"/"At maximum" hint |
| `src/components/Counter/CounterHistory.tsx` | Renders the history list or an empty-state message |
| `src/index.css` | Global reset, dark color scheme, centered body |
| `src/App.css` | Layout and title styling for the `.app` shell |
| `src/components/Counter/counter.css` | All counter component styling |
| `vite.config.ts` | Vite config with the React plugin |

## Architecture

A single stateful container (`Counter`) passes data down and callbacks up to three presentational children (`CounterDisplay`, `CounterControls`, `CounterHistory`). State lives in exactly one place, children never mutate it, and the UI derives disabled/hint states from props.

```
src/
  main.tsx
  App.tsx
  App.css
  index.css
  components/
    Counter/
      Counter.tsx
      CounterControls.tsx
      CounterDisplay.tsx
      CounterHistory.tsx
      counter.css
```

## Docs

See [docs/BUILDING.md](docs/BUILDING.md) for a basics-to-advanced walkthrough of how this app is built.
