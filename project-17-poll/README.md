# Poll App

A single-page polling app where you can create polls with deadlines, vote once per poll, switch your vote, and watch results update live, with everything persisted in localStorage.

## Features

- Create a poll with 2-8 options and an optional closing deadline (5m / 30m / 1h / 24h / manual) via `CreatePollForm`.
- Vote once per poll; clicking another option moves your vote, not doubles it (`vote` in `src/utils/poll.ts`).
- Live countdown ("Closes in 1h 5m") driven by a ticking clock in `usePolls`, and automatic close when the deadline passes.
- Polls split into Open / Closed sections, with open polls sorted by soonest deadline and closed polls by most recent (`sortOpenPolls`, `sortClosedPolls`).
- Result bars show per-option percentage and vote count; the leading option(s) are highlighted via `leaderOptionIds`.
- Close, reopen, and delete any poll from the card footer.
- Every poll is persisted to `localStorage` through the generic `useLocalStorageState` hook, so reloads keep your data.
- Ships with seed data (`src/data/seed.ts`) including an open, a closed, and a never-closing poll.

## Run it

```
npm install
npm run dev
```

Build and lint:

```
npm run build
npm run lint
```

## Key files

| Path | What it does |
| --- | --- |
| `src/main.tsx` | Entry point; mounts `<App />` inside `<StrictMode>`. |
| `src/App.tsx` | Top-level layout, header counts, and Open/Closed sections. |
| `src/types.ts` | The `Poll` and `PollOption` data shapes. |
| `src/hooks/usePolls.ts` | Central state: polls, the ticking `now` clock, and all actions. |
| `src/hooks/useLocalStorageState.ts` | Generic `useState` wrapper that syncs to `localStorage`. |
| `src/utils/poll.ts` | Pure functions: open/closed checks, voting, percentages, sorting, countdown text. |
| `src/data/seed.ts` | `SEED_POLLS` starter data built with a `seedPoll` helper. |
| `src/components/PollCard/PollCard.tsx` | Renders one poll, its result rows, and Close/Reopen/Delete actions. |
| `src/components/CreatePollForm/CreatePollForm.tsx` | Modal form for question, options, and duration. |

## Architecture

Pure logic (voting, percentages, sorting) lives in `src/utils/poll.ts`, all state and actions are owned by the `usePolls` hook, and components stay presentational: `App` composes `PollCard` and `CreatePollForm`, passing callbacks down. Persistence is a thin generic hook, `useLocalStorageState`, that `usePolls` builds on.

```
src/
  main.tsx
  App.tsx
  types.ts
  App.css / index.css
  components/
    PollCard/PollCard.tsx + poll-card.css
    CreatePollForm/CreatePollForm.tsx + create-poll-form.css
  data/seed.ts
  hooks/usePolls.ts
  hooks/useLocalStorageState.ts
  utils/poll.ts
```

## Docs

See `docs/BUILDING.md` for a basics-to-advanced walkthrough of how this app is built.
