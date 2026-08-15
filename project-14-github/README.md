# GitHub Profile

A small React app that looks up any GitHub username against the GitHub REST API and renders the result as a profile card, a language breakdown, and a repository list.

## Features

- Search by username; the search fires automatically after a 450 ms pause while typing, or immediately on Enter
- Profile card with avatar, name, bio, location, company, blog, follower/following/repo counts and join date
- Language breakdown computed from the fetched repos, drawn as bars relative to the most common language
- Repository list that hides forks, sorts by stars, and shows description, topics, language, stars, forks and last-updated time
- In-memory session cache (a `Map` in `src/utils/githubApi.ts`) so repeat lookups skip the network
- Loading skeleton and typed error states for network failure, rate limiting and unknown users, with a "Try again" button
- The last searched query is remembered across reloads via a custom `useLocalStorageState` hook

## Run it

```
npm install
npm run dev
```

Other scripts (from `package.json`):

- `npm run build` - type-check with `tsc -b` and bundle with `vite build`
- `npm run lint` - lint with oxlint
- `npm run preview` - serve the production build

## Key files

| Path | What it does |
| --- | --- |
| `src/main.tsx` | Entry point; mounts `<App />` into `#root` inside `StrictMode` |
| `src/App.tsx` | Layout, search state, debounce, status-driven rendering, retry |
| `src/types.ts` | TypeScript interfaces for GitHub user/repo data and error shapes |
| `src/hooks/useGitHubProfile.ts` | Custom hook: fetch, cache, abort and a status state machine |
| `src/hooks/useLocalStorageState.ts` | Generic `useState` that persists to `localStorage` |
| `src/utils/githubApi.ts` | `fetchProfile` against `https://api.github.com`, error mapping, in-memory cache |
| `src/utils/format.ts` | Pure helpers: `formatCount`, `formatJoined`, `formatUpdated`, `withProtocol` |
| `src/components/SearchBar/SearchBar.tsx` | Controlled search form |
| `src/components/ProfileCard/ProfileCard.tsx` | User identity and stats |
| `src/components/LanguageBreakdown/LanguageBreakdown.tsx` | Per-language counts and relative bars |
| `src/components/RepoList/RepoList.tsx` | Sorted, non-fork repository rows |

## Architecture

Almost all logic lives outside the view components. `App` owns the UI state; the `useGitHubProfile` hook turns a username into a profile through a four-status state machine (`idle`, `loading`, `success`, `error`); `src/utils/githubApi.ts` handles the HTTP work and caching; and the components under `src/components/` are presentational, receiving typed props and rendering data without fetching anything themselves. Each component ships with its own CSS file.

```
src/
  main.tsx
  App.tsx
  types.ts
  components/
    SearchBar/
    ProfileCard/
    LanguageBreakdown/
    RepoList/
  hooks/
    useGitHubProfile.ts
    useLocalStorageState.ts
  utils/
    githubApi.ts
    format.ts
```

## Docs

See [docs/BUILDING.md](docs/BUILDING.md) for a walkthrough that goes from the basics (components, props, state) to more advanced patterns (async fetch, loading and error states, debouncing, caching, custom hooks).
