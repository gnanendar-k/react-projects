# Pomodoro Timer

A React + TypeScript pomodoro timer with a deadline-based countdown, Web Audio chimes, persistent focus history, stats, and a 14-day chart.

## Features

- Focus / short break / long break cycle with configurable minutes (`workMinutes`, `shortBreak`, `longBreak`, `longEvery`) in `src/types.ts`.
- Drift-free deadline-based countdown that stores an `endsAt` timestamp and recomputes seconds each tick (`src/hooks/useTimer.ts`).
- Start, pause, reset, and skip controls (`src/components/TimerFace/TimerFace.tsx`).
- Animated conic-gradient progress ring driven by a CSS custom property (`src/components/TimerFace/TimerFace.css`).
- Cycle dots showing pomodoros completed toward the next long break.
- Web Audio chimes on phase transitions, generated in code with no audio files (`src/audio/chimes.ts`).
- Settings dialog with validated number inputs and a reset-to-defaults button (`src/components/SettingsForm/SettingsForm.tsx`).
- Stats panel: total focus time, pomodoros, day streak, and best day (`src/components/StatsPanel/StatsPanel.tsx`).
- Last-14-days focus bar chart (`src/components/FocusChart/FocusChart.tsx`).
- Settings and focus log persisted to `localStorage` (`src/hooks/useLocalStorageState.ts`).
- Deterministic 14-day demo history via a seeded PRNG (`src/data/seed.ts`).

## Run it

```sh
npm install
npm run dev
```

Other scripts from `package.json`: `npm run lint` (oxlint), `npm run build` (`tsc -b && vite build`), `npm run preview`.

## Key files

| Path | What it does |
| --- | --- |
| `src/App.tsx` | Root component; owns state and wires everything together |
| `src/types.ts` | `Phase`, `Settings`, `FocusLog`, `ChartDatum` types + `DEFAULT_SETTINGS` |
| `src/hooks/useTimer.ts` | Deadline-based countdown hook with `start`/`pause`/`reset`/`skip` |
| `src/hooks/useLocalStorageState.ts` | Generic `useState` that reads/writes `localStorage` |
| `src/components/TimerFace/TimerFace.tsx` | Clock, progress ring, cycle dots, and controls |
| `src/components/SettingsForm/SettingsForm.tsx` | Modal settings editor |
| `src/components/StatsPanel/StatsPanel.tsx` | Total focus, pomodoros, streak, best day |
| `src/components/FocusChart/FocusChart.tsx` | 14-day bar chart |
| `src/utils/pomodoro.ts` | Phase math, formatting, log/streak/chart helpers |
| `src/utils/dates.ts` | UTC date-key helpers |
| `src/audio/chimes.ts` | Web Audio phase-complete chimes |
| `src/data/seed.ts` | Seeded demo focus history |

## Architecture

`App` is the single owner of all persistent state (`settings` and `log` via `useLocalStorageState`) and the timer (via `useTimer`). Pure helpers in `src/utils/` do all the math, so components stay dumb: `TimerFace` renders the clock, `StatsPanel` and `FocusChart` derive from the immutable focus log, and `SettingsForm` edits a local draft before saving.

```
src/
  App.tsx
  types.ts
  main.tsx
  audio/chimes.ts
  data/seed.ts
  hooks/useLocalStorageState.ts
  hooks/useTimer.ts
  utils/dates.ts
  utils/pomodoro.ts
  components/
    TimerFace/    FocusChart/
    SettingsForm/ StatsPanel/
```

## Docs

See [docs/BUILDING.md](docs/BUILDING.md) for a basics-to-advanced walkthrough of how this app is built.
