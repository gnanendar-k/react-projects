# Building Pomodoro Timer — from basics to advanced

A walkthrough of `project-25-pomodoro` (React 19, TypeScript, Vite — see `package.json`). It starts where a beginner starts (components, props, JSX) and climbs to the patterns this codebase actually uses: deadline-based countdowns, custom hooks with ref-stable callbacks, Web Audio, immutable state updates, and derived data. Everything below quotes real code; read the named file alongside each section.

## 1. Basics — the foundation

**The entry point.** The page is a single `<div id="root">` in `index.html` with the title `Pomodoro Timer`:

```html
<title>Pomodoro Timer</title>
<div id="root"></div>
<script type="module" src="/src/main.tsx"></script>
```

`src/main.tsx` mounts the app with `createRoot` and `StrictMode`:

```tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

**Components, props, and composition.** `src/App.tsx` renders four child components and passes them only the data and callbacks they need. Props flow one way — parents pass down, children report events up:

```tsx
<TimerFace state={state} settings={settings} onStart={start} onPause={pause} onReset={reset} onSkip={skip} />
```

Each component lives in its own folder with its CSS: `src/components/TimerFace/TimerFace.tsx`, `SettingsForm`, `StatsPanel`, `FocusChart`.

**Types keep the data shape honest.** `src/types.ts` defines every domain concept up front — the phase machine, user settings, and the focus log:

```ts
export type Phase = 'work' | 'short' | 'long'

export interface Settings {
  workMinutes: number
  shortBreak: number
  longBreak: number
  longEvery: number
}

export const DEFAULT_SETTINGS: Settings = { workMinutes: 25, shortBreak: 5, longBreak: 15, longEvery: 4 }
```

**Styling with CSS variables.** Global color tokens live in `src/index.css` (`--accent`, `--ring-work`, `--ring-break`, `--track`). Components reuse them instead of hard-coding colors.

## 2. State and interaction

**Local UI state.** `App` tracks whether the settings dialog is open with a plain `useState`:

```tsx
const [showSettings, setShowSettings] = useState(false)
```

The dialog renders conditionally and commits on save (`src/App.tsx`):

```tsx
{showSettings && (
  <SettingsForm settings={settings} onSave={(next) => { setSettings(next); setShowSettings(false) }} onClose={() => setShowSettings(false)} />
)}
```

**Draft-then-commit editing.** `SettingsForm` does not mutate app settings on every keystroke. It keeps a local `draft` copy, validates each number, and only calls `onSave` on Save:

```tsx
const [draft, setDraft] = useState(settings)

const set = (key: keyof Settings, value: number) => {
  const safe = Number.isFinite(value) ? Math.max(1, Math.round(value)) : 1
  setDraft((prev) => ({ ...prev, [key]: safe }))
}
```

**Modal interaction.** The overlay closes on outside click; the inner panel stops propagation and declares itself a dialog (`src/components/SettingsForm/SettingsForm.tsx`):

```tsx
<div className="overlay" onClick={onClose}>
  <div className="settings" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
```

**Props as the interface.** `TimerFace` derives everything it renders from `state` + `settings` and delegates all button actions upward. Its `progress` drives the ring, a conic-gradient whose stop is set by a CSS custom property:

```tsx
const duration = phaseDurationSeconds(phase, settings)
const progress = duration > 0 ? (duration - secondsLeft) / duration : 0
// ...
style={{ '--progress': `${progress * 360}deg` } as CSSProperties}
```

```css
background: conic-gradient(var(--accent) var(--progress), var(--track) 0deg);
```

## 3. Deeper patterns

**Deadline-based countdown instead of decrementing a counter.** Most naive timers tick `secondsLeft - 1` each interval and drift when the browser throttles background tabs. `useTimer` (`src/hooks/useTimer.ts`) instead stores an `endsAt` epoch timestamp and recomputes the difference every 250ms, so the displayed value always reflects real time:

```ts
const id = window.setInterval(() => {
  const left = Math.max(0, Math.round((state.endsAt - Date.now()) / 1000))
  setState((prev) => (prev.running && prev.endsAt === state.endsAt ? { ...prev, secondsLeft: left } : prev))
  // ...
}, 250)
```

`start` sets the deadline once; `pause` snaps `secondsLeft` to the current difference and clears the deadline. Background throttling never makes the timer lose time.

**Custom hook with a ref-stable callback.** `useTimer` needs to call the parent's completion callback (`playChime` + logging in `App`) from inside its own effect, but putting that callback in the effect's dependency array would restart the interval every render. The hook stores it in a ref and refreshes it each render:

```ts
const onCompleteRef = useRef(onPhaseComplete)
useEffect(() => {
  onCompleteRef.current = onPhaseComplete
}, [onPhaseComplete])
```

The effect depends only on `[state.running, state.endsAt, settings]` and always calls `onCompleteRef.current(...)` — always the latest callback, never a stale one.

**Self-advancing phase machine.** When the interval reaches zero it computes the next phase inline with an updater function — no separate effect needed:

```ts
setState((prev) => {
  const wasWork = prev.phase === 'work'
  const completed = wasWork ? prev.completed + 1 : prev.completed
  const next = nextPhase(prev.phase, completed, settings)
  onCompleteRef.current(prev.phase)
  return {
    phase: next,
    secondsLeft: phaseDurationSeconds(next, settings),
    running: true,
    completed,
    endsAt: Date.now() + phaseDurationSeconds(next, settings) * 1000,
  }
})
```

Phase ordering is pure logic in `src/utils/pomodoro.ts` — every Nth work session ends in a long break:

```ts
export function nextPhase(phase: Phase, completedInCycle: number, settings: Settings): Phase {
  if (phase === 'work') {
    return completedInCycle > 0 && completedInCycle % settings.longEvery === 0 ? 'long' : 'short'
  }
  return 'work'
}
```

**Web Audio chimes, synthesized in code.** `src/audio/chimes.ts` builds tones with `OscillatorNode` + `GainNode` and an exponential envelope — no audio assets. A lazy module-level `AudioContext` is created/resumed on first use, and `playChime` picks a double-beep by phase:

```ts
export function playChime(phase: 'work' | 'break') {
  const audio = context()
  if (!audio) return
  const now = audio.currentTime
  if (phase === 'work') {
    beep(audio, 660, now)
    beep(audio, 880, now + 0.22)
  } else {
    beep(audio, 440, now)
    beep(audio, 550, now + 0.25)
  }
}
```

**Persistent state.** `useLocalStorageState` (`src/hooks/useLocalStorageState.ts`) is a generic hook that lazily initializes from `localStorage` (tolerating JSON errors) and writes back on every change:

```ts
const [state, setState] = useState<T>(() => {
  // ...
  try {
    const raw = window.localStorage.getItem(key)
    return raw !== null ? (JSON.parse(raw) as T) : initialValue
  } catch {
    return initialValue
  }
})

useEffect(() => {
  try { window.localStorage.setItem(key, JSON.stringify(state)) } catch { /* storage unavailable */ }
}, [key, state])
```

`App` uses it for both `settings` and the focus `log`, so both survive reloads.

**Immutable focus log updates.** The log is a plain object mapping date keys to `{ focusMinutes, pomodoros }`. `App` appends a completed work session with a pure update that spreads the previous log and replaces only one day:

```tsx
const handlePhaseComplete = useCallback((phase: Phase) => {
  playChime(phase === 'work' ? 'work' : 'break')
  if (phase === 'work') {
    const today = todayKey()
    setLog((prev) => recordDay(prev, today, settings.workMinutes, 1))
  }
}, [settings.workMinutes, setLog])
```

`recordDay` returns a new `FocusLog`, leaving the old one untouched — safe for React re-rendering and `useMemo` derivations:

```ts
export function recordDay(log: FocusLog, date: string, focusMinutes: number, pomodoros: number): FocusLog {
  const prev = log[date] ?? { focusMinutes: 0, pomodoros: 0 }
  return {
    ...log,
    [date]: { focusMinutes: prev.focusMinutes + focusMinutes, pomodoros: prev.pomodoros + pomodoros },
  }
}
```

**Derived statistics.** All stats are computed, not stored: `totalFocusMinutes`, `totalPomodoros`, `focusStreak`, and `bestDay` reduce over the log (`src/utils/pomodoro.ts`). `StatsPanel` just calls them:

```tsx
<span className="stat__value">{formatDuration(totalFocusMinutes(log))}</span>
<span className="stat__value">{totalPomodoros(log)}</span>
```

`focusStreak` counts consecutive days (ending today, or yesterday if today is empty) with at least one minute of focus.

**Chart data as a pure transformation.** `chartData` fills a fixed window of the last N days (oldest first) so the chart always shows 14 bars even on day one:

```ts
export function chartData(log: FocusLog, today: string, days: number): ChartDatum[] {
  const out: ChartDatum[] = []
  const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = addDays(today, -offset)
    out.push({ date, minutes: log[date]?.focusMinutes ?? 0, label: WEEKDAYS[weekday(date)] })
  }
  return out
}
```

`FocusChart` renders plain HTML/CSS bars (no chart library), scaling each against the max and highlighting today:

```tsx
style={{ height: `${Math.max(d.minutes > 0 ? 6 : 2, (d.minutes / max) * 100)}%` }}
```

**Deterministic demo data.** `src/data/seed.ts` builds a believable 14-day history using a seeded `mulberry32` PRNG plus a forced 3-day streak, so stats look alive on first load while staying reproducible:

```ts
export function buildSeedLog(): FocusLog {
  const rand = mulberry32(7)
  // ...
  log[streak1] = { focusMinutes: 100, pomodoros: 4 }
  // ...
}
```

## 4. Architecture and data flow

The component tree is shallow; `App` is the single source of truth.

```
App (useLocalStorageState: settings, log; useTimer; useMemo: chart)
├── TimerFace      (renders clock/ring/dots/controls; calls start/pause/reset/skip)
├── StatsPanel     (pure derivations from log)
├── FocusChart     (renders chartData(log, today, 14))
└── SettingsForm   (draft edit; onSave commits back to settings)
```

Data flows down as props and results flow up as callbacks:

- `settings` goes to `useTimer`, `TimerFace`, and the header subtitle.
- `useTimer` exposes a `TimerState` plus four actions; completion bubbles to `App.handlePhaseComplete`, which chimes and records a work session.
- The `log` is only mutated in `App` via `recordDay`; `StatsPanel` and `FocusChart` derive from it.
- `chart` is memoized and recomputed only when `log` or the day changes:

```tsx
const today = useMemo(() => todayKey(), [])
const chart = useMemo(() => chartData(log, today, 14), [log, today])
```

Pure helpers in `src/utils/` (`dates.ts` for UTC date keys, `pomodoro.ts` for phase/format/stat math) keep the components free of business logic. Constants and types live in `src/types.ts`.

## 5. Taking it further

Ideas that follow directly from patterns already present here:

- **Notifications.** `handlePhaseComplete` in `src/App.tsx` is the single funnel for phase endings — an ideal place to also fire the Notification API alongside `playChime`.
- **Keyboard shortcuts.** Wire Space to `start`/`pause` and R to `reset` in `App`, mirroring how `useTimer` already exposes stable actions.
- **Rescheduling on settings change.** Today `useTimer` restarts on settings change via its effect deps; consider recomputing `endsAt` mid-session instead.
- **More chart windows.** `chartData` already takes a `days` parameter and `FocusChart` renders any window — a 7-day/30-day toggle is a small pure change.
- **More hooks.** `useLocalStorageState` shows the pattern; a `useMediaQuery` or `useKeyboardShortcuts` hook would slot into the same `src/hooks/` folder.
- **Unit tests.** The pure functions in `src/utils/` (`nextPhase`, `recordDay`, `focusStreak`, `chartData`) are ideal candidates — no mocks needed.
