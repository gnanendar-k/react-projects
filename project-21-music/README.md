# Music Player

A browser music player built with React 19, TypeScript, and Vite that synthesizes every track live with the Web Audio API — there are no audio files and no network requests.

## Features

- Web Audio synthesis: every track is generated from a numeric seed (`composeTrack` in `src/audio/synth.ts`)
- 16 tracks across 6 genres (Synthwave, Chill, Indie, Ambient, Electronic, House) with generated cover colors
- Search across title, artist, album, and genre
- Favorites, persisted to `localStorage` via `useLocalStorageState`
- Sidebar navigation: All Tracks, Favorites, and per-genre views
- Player controls: play/pause, next/prev, seek bar, volume, and mute
- Shuffle and repeat modes (off / all / one)
- Settings (volume, shuffle, repeat) persisted to `localStorage`

## Run it

```
npm install
npm run dev
```

Scripts: `npm run dev` (Vite dev server), `npm run build` (`tsc -b && vite build`), `npm run lint` (oxlint), `npm run preview`.

## Key files

| Path | What it does |
| --- | --- |
| `index.html` | HTML entry point; sets the page title "Music Player" |
| `src/main.tsx` | Creates the React root and mounts `<App />` in `StrictMode` |
| `src/App.tsx` | Top-level state: view, search, favorites, settings, current track; wires everything together |
| `src/types.ts` | Shared types: `Track`, `RepeatMode`, `PlayerSettings`, `LibraryView` |
| `src/data/library.ts` | 16 seed tracks and the exported `LIBRARY`; `genres` helper |
| `src/audio/synth.ts` | `composeTrack(seed)` — deterministic, seeded note composition |
| `src/audio/player.ts` | `SynthPlayer` class — Web Audio playback, seek, volume, pause |
| `src/hooks/usePlayer.ts` | React hook bridging `SynthPlayer` to React state |
| `src/hooks/useLocalStorageState.ts` | State that reads and writes `localStorage` |
| `src/utils/track.ts` | Pure helpers: next/prev queue, search, duration format, favorites toggle |
| `src/components/Sidebar/Sidebar.tsx` | Navigation: All Tracks, Favorites, Genres |
| `src/components/TrackList/TrackList.tsx` | Search box and track table with star buttons |
| `src/components/PlayerBar/PlayerBar.tsx` | Playback controls, seek bar, volume, shuffle/repeat |

## Architecture

`src/App.tsx` owns all UI state (current view, search query, favorites, settings, current track) and derives the visible queue with `visibleFor` + `filterTracks`. It passes data and callbacks down to three presentational components: Sidebar, TrackList, and PlayerBar. Audio stays outside React in the `SynthPlayer` class; `usePlayer` bridges it into React state with refs and effects.

```
src/
├── App.tsx
├── App.css
├── main.tsx
├── index.css
├── types.ts
├── audio/          # synthesis + Web Audio playback
│   ├── player.ts
│   └── synth.ts
├── components/     # presentational UI
│   ├── PlayerBar/
│   ├── Sidebar/
│   └── TrackList/
├── data/           # track library
│   └── library.ts
├── hooks/          # React glue for audio + persistence
│   ├── useLocalStorageState.ts
│   └── usePlayer.ts
└── utils/          # pure helpers
    └── track.ts
```

## Docs

See [docs/BUILDING.md](docs/BUILDING.md) for a basics-to-advanced walkthrough of how this app is built.
