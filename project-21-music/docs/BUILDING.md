# Building Music Player — from basics to advanced

This project is a music player where every track is synthesized in the browser with the Web Audio API — no audio files exist. It is a compact React 19 + TypeScript + Vite app that works well as a learning roadmap: a few stateful React patterns on top of a genuinely non-trivial audio engine.

You will learn, in order: how the app boots; how shared TypeScript types shape it; how state, search, and favorites work in `App.tsx`; how `localStorage` persistence is wrapped in a custom hook; how a real audio engine is built outside React and bridged back in with `useRef` and `useEffect`; and how it all fits one data-flow story. Read the code alongside this guide — every claim points to a real file.

## 1. Basics — the foundation

### Entry point: `index.html` + `src/main.tsx`

Like every Vite app, `index.html` is the only HTML file. It sets the title, provides the `#root` div, and loads the TypeScript entry point:

```html
<!-- index.html -->
<title>Music Player</title>
...
<div id="root"></div>
<script type="module" src="/src/main.tsx"></script>
```

`src/main.tsx` mounts React into that div. `StrictMode` double-invokes renders and effects in development to surface bugs:

```tsx
// src/main.tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

### Types first: `src/types.ts`

Before any component, the app defines its data shapes in `src/types.ts`, imported across `App.tsx`, the audio engine, hooks, and components — one definition, many consumers:

```ts
// src/types.ts
export interface Track {
  id: number
  title: string
  artist: string
  album: string
  genre: string
  year: number
  duration: number
  seed: number
  cover: string
}

export type RepeatMode = 'off' | 'all' | 'one'
export type LibraryView = { kind: 'all' } | { kind: 'favorites' } | { kind: 'genre'; genre: string }
```

`LibraryView` is a discriminated union. The `kind` field lets one state value drive every navigation decision in the app.

### The library: `src/data/library.ts`

Tracks are seed data, not audio files. Each of the 16 `SEED_TRACKS` gets an id, a seed, a duration (computed from the synth!), and a cover color:

```ts
// src/data/library.ts
export function buildLibrary(): Track[] {
  return SEED_TRACKS.map((track, index) => ({
    ...track,
    id: index,
    seed: 100 + index,
    duration: composeTrack(100 + index).duration,
    cover: COVERS[index % COVERS.length],
  }))
}
export const LIBRARY: Track[] = buildLibrary()
```

`genres` derives the list with a `Set`, sorted. This is the classic "data module" pattern: one place builds the static dataset, the rest of the app imports `LIBRARY`.

## 2. State and interaction

All interactive state lives in `src/App.tsx`, making it the single source of truth:

```tsx
// src/App.tsx
const [view, setView] = useState<LibraryView>({ kind: 'all' })
const [query, setQuery] = useState('')
const [favorites, setFavorites] = useLocalStorageState<number[]>('music-favorites', [])
const [settings, setSettings] = useLocalStorageState<PlayerSettings>('music-settings', {
  volume: 0.8,
  shuffle: false,
  repeat: 'off',
})
```

Two of these use `useLocalStorageState`, a tiny custom hook that initializes from `localStorage` and writes back on every change:

```tsx
// src/hooks/useLocalStorageState.ts
const [state, setState] = useState<T>(() => {
  try {
    const stored = window.localStorage.getItem(key)
    return stored !== null ? (JSON.parse(stored) as T) : initialValue
  } catch {
    return initialValue
  }
})
useEffect(() => {
  try {
    window.localStorage.setItem(key, JSON.stringify(state))
  } catch {}
}, [key, state])
```

Key ideas: the lazy `useState` initializer runs once, so storage is read only at mount; the `useEffect` mirrors state out on every change; the `try/catch` guards against storage being unavailable or corrupt.

### Derived data, not duplicated data

The visible queue is computed from view + query + favorites, never stored separately:

```tsx
// src/App.tsx
function visibleFor(view: LibraryView, query: string, favorites: number[]): Track[] {
  let tracks = filterTracks(LIBRARY, query)
  if (view.kind === 'favorites') {
    tracks = tracks.filter((track) => favorites.includes(track.id))
  } else if (view.kind === 'genre') {
    tracks = tracks.filter((track) => track.genre === view.genre)
  }
  return tracks
}
```

`filterTracks` (in `src/utils/track.ts`) is a pure function — same input, same output, no side effects:

```ts
// src/utils/track.ts
export function filterTracks(tracks: Track[], query: string): Track[] {
  const q = query.trim().toLowerCase()
  if (!q) return tracks
  return tracks.filter((track) =>
    [track.title, track.artist, track.album, track.genre].some((field) =>
      field.toLowerCase().includes(q),
    ),
  )
}
```

The search input in `src/components/TrackList/TrackList.tsx` is a controlled component — its value always comes from React state, and typing only calls `onQueryChange`. Favorites work the same way, calling a pure helper that returns a new array:

```ts
// src/utils/track.ts
export function toggleId(ids: number[], id: number): number[] {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]
}
```

`App.tsx` uses the functional updater form so the new value derives from latest state: `setFavorites((prev) => toggleId(prev, id))`.

### Lifting state up

`Sidebar`, `TrackList`, and `PlayerBar` are presentational: they receive props and call callbacks when the user acts. The TrackList row click:

```tsx
// src/components/TrackList/TrackList.tsx
<tr
  key={track.id}
  className={`track-list__row${isCurrent ? ' track-list__row--current' : ''}`}
  onClick={() => onPlay(track)}
>
```

The star button stops propagation so clicking it does not also start the track:

```tsx
// src/components/TrackList/TrackList.tsx
onClick={(event) => {
  event.stopPropagation()
  onToggleFavorite(track.id)
}}
```

This "state up, data down" split keeps `App.tsx` readable: it knows how the app behaves; the leaf components only render and report events.

## 3. Deeper patterns — the audio engine

There is no `<audio>` element and no media files; music is generated as Web Audio nodes in two layers.

### Layer 1 — deterministic composition: `src/audio/synth.ts`

`composeTrack(seed)` turns one number into a full arrangement. A seeded PRNG (`mulberry32`) makes the result deterministic — the same seed always produces the same song, which is why durations in `library.ts` are stable at build time:

```ts
// src/audio/synth.ts
const SCALE = [0, 3, 5, 7, 10] // minor-pentatonic semitone offsets

function semitoneToFreq(semitone: number): number {
  return 440 * Math.pow(2, (semitone - 9) / 12)
}

export function composeTrack(seed: number): Composed {
  const rand = mulberry32(seed)
  const bpm = 96 + Math.floor(rand() * 48)
  const bars = 8 + Math.floor(rand() * 4)
  const stepDur = 60 / bpm / 2
  ...
}
```

The melody loop schedules eighth-note steps (`stepDur`), skips notes randomly (`if (rand() < 0.22) continue`), and picks scale degrees. The output is a plain array of `Note` objects — no audio yet. Separating "what notes to play" from "how to play them" is the key design decision: `synth.ts` is pure computation, `player.ts` is pure audio plumbing.

### Layer 2 — playback: `src/audio/player.ts`

`SynthPlayer` is a plain class, not a React component. It owns an `AudioContext` and schedules oscillator nodes at exact times using the context's clock:

```ts
// src/audio/player.ts
private scheduleNote(note: Note, at: number): void {
  if (this.ctx === null || this.gainNode === null) return
  const osc = this.ctx.createOscillator()
  osc.type = note.wave
  osc.frequency.value = note.freq
  const envelope = this.ctx.createGain()
  envelope.gain.setValueAtTime(0.0001, at)
  envelope.gain.exponentialRampToValueAtTime(note.gain, at + 0.02)
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + note.dur)
  osc.connect(envelope)
  envelope.connect(this.gainNode)
  osc.start(at)
  osc.stop(at + note.dur + 0.05)
  this.sources.push(osc)
}
```

Each note is an oscillator into an amplitude envelope (quick attack, decay to silence) feeding a shared `gainNode` that acts as master volume. `play()` composes the track, schedules every note relative to `ctx.currentTime`, and sets a `setTimeout` to fire `onEnded` when the track finishes:

```ts
// src/audio/player.ts
play(track: Track, from = 0): void {
  ...
  this.duration = track.duration
  const { notes } = composeTrack(track.seed)
  const now = this.ctx.currentTime
  ...
  for (const note of notes) {
    if (note.at + note.dur <= fromClamped) continue
    this.scheduleNote(note, now + (note.at - fromClamped))
  }
  ...
  this.endTimer = window.setTimeout(() => {
    this.clearSources()
    this.current = null
    this.onEnded?.()
  }, remainingMs)
}
```

`position` is computed from the audio clock (`sourceStartAt + (ctx.currentTime - ctxStartAt)`), not a counter, so the display tracks the real scheduled time. `pause()` freezes `sourceStartAt`; `seek()` re-schedules from a new offset; `setVolume()` ramps the master gain with `setTargetAtTime`. The class exposes a tiny, UI-agnostic surface: `play`, `pause`, `seek`, `setVolume`, `isPlaying`, `position`, `onEnded`, `destroy`.

### Layer 3 — bridging into React: `src/hooks/usePlayer.ts`

React state and the audio clock are different systems. `usePlayer` creates the player once and keeps it in a ref so it survives re-renders:

```ts
// src/hooks/usePlayer.ts
const playerRef = useRef<SynthPlayer | null>(null)
if (playerRef.current === null) playerRef.current = new SynthPlayer()
const player = playerRef.current
```

Effects connect the imperative player to React state. One subscribes `onEnded` (via a ref so the latest callback is always read, avoiding stale closures); another polls the player's position while playing:

```ts
// src/hooks/usePlayer.ts
useEffect(() => {
  if (!isPlaying) return
  const id = window.setInterval(() => setPosition(player.position), 250)
  return () => window.clearInterval(id)
}, [isPlaying, player])
```

The interval exists only while `isPlaying` is true — clean, short-lived subscriptions. Actions are wrapped in `useCallback` so the stable `player` identity keeps them stable:

```ts
// src/hooks/usePlayer.ts
const toggle = useCallback(() => {
  if (isPlaying) {
    player.pause()
    setPosition(player.position)
    setIsPlaying(false)
  } else if (currentTrack !== null) {
    player.play(currentTrack, player.position)
    setIsPlaying(true)
  }
}, [player, isPlaying, currentTrack])
```

### The stale-closure escape hatch: `currentIdRef`

`App.tsx` tracks the current track both as state (for rendering) and in a ref (for reading inside callbacks), updated atomically:

```tsx
// src/App.tsx
const currentIdRef = useRef<number | null>(null)
const [currentId, setCurrentId] = useState<number | null>(null)
const setBothCurrent = useCallback((id: number | null) => {
  currentIdRef.current = id
  setCurrentId(id)
}, [])
```

`onEnded` and `handleNext` read `currentIdRef.current` instead of the state variable. Reading `currentId` directly would recreate the callback on every re-render and restart the subscription; the ref keeps one stable identity.

### Queue logic: `src/utils/track.ts`

`nextIndex` decides what plays next, honoring shuffle and repeat. Repeat `'one'` re-selects the current track; shuffle picks a random index; otherwise it walks forward, wrapping to the start only in repeat `'all'` mode:

```ts
// src/utils/track.ts
export function nextIndex(queue, currentId, repeat, shuffle): number | null {
  if (queue.length === 0) return null
  if (repeat === 'one') {
    return queue.findIndex((track) => track.id === currentId)
  }
  const current = queue.findIndex((track) => track.id === currentId)
  if (shuffle) {
    return current < 0 ? 0 : Math.floor(Math.random() * queue.length)
  }
  const next = current + 1
  if (next < queue.length) return next
  return repeat === 'all' ? 0 : null
}
```

`App.tsx` wires this into auto-advance: when a track ends, `onEnded` computes the next id — or clears playback when the queue ends. The "previous" button does double duty: if you are more than 3 seconds in, it restarts the track instead of switching (`App.tsx` `handlePrev`).

## 4. Architecture and data flow

The app is a clean three-tier structure:

```
static data (library.ts)
        |
        v
App.tsx: state + derived queue + player wiring
        |                        |
        v                        v
presentational components   usePlayer -> SynthPlayer (audio)
(Sidebar, TrackList,            + useLocalStorageState
 PlayerBar)
```

- Data flows down as props; events flow up as callbacks. Components never read `LIBRARY` directly — the queue is derived in `App.tsx` and passed down.
- Pure logic lives in `src/utils/track.ts` (queue, search, format, favorites) and is called from `App.tsx`, never from components.
- The audio engine is a class React never renders; `usePlayer` is the thin adapter.
- Persistence is a reusable hook (`useLocalStorageState`) used for both favorites and settings.
- `formatDuration` (in `src/utils/track.ts`) converts seconds to `m:ss`, used in both `TrackList` and `PlayerBar`.

The wiring lives entirely in `App.tsx`'s return: `Sidebar` gets navigation props, `TrackList` gets the queue + search + favorites, `PlayerBar` gets the current track and all transport handlers.

## 5. Taking it further

Honest next steps based on what already exists:

- Add keyboard shortcuts (space = play/pause, arrows = seek). The handlers already exist as `toggle`, `seek`, `handleNext`, `handlePrev` in `App.tsx`.
- Use the Media Session API (`navigator.mediaSession`) so OS media controls show `track.title` / `track.artist` and forward commands to the same handlers.
- Add a persisted play queue. Today the queue is always derived from `view + query + favorites`.
- Move composition off the main thread: `composeTrack` is pure, so it could run in a Web Worker and `SynthPlayer.play` could consume its output.
- Swap in real audio files: the small `SynthPlayer` contract (`play`, `pause`, `seek`, `setVolume`, `onEnded`) could be implemented by an `<audio>`-element player without touching the UI.
- Extract transport logic into a reducer or context if `App.tsx` grows; today lifting state up is still the right call.
- Add tests for the pure functions (`filterTracks`, `nextIndex`, `toggleId`, `formatDuration`, `composeTrack`) — they have no DOM or audio dependencies.
