# Flashcards

A flashcards study app built with React 19, TypeScript, Vite, and the React Router data layer (loaders, actions, lazy routes) to teach client-side routing and server-style data flow.

## Features

- Deck management: list decks, create a new deck, and delete decks (`src/pages/DeckListPage`, `src/pages/NewDeckPage`)
- Card management per deck: add cards with validation, and remove individual cards (`src/pages/DeckDetailPage`)
- Study mode: flip cards to reveal answers, rate each card `correct` or `review`, and get a session score with a restart option (`src/pages/StudyPage`)
- Data persisted in `localStorage` behind a module-level store that simulates an async API with 250ms latency and seeded demo decks (`src/data/decks.ts`)
- Client routing with nested routes, redirects, a 404 page, an error boundary, and a pending-navigation loading bar (`src/router.tsx`, `src/components/Layout/Layout.tsx`, `src/components/RouteError/RouteError.tsx`)
- Route-based code splitting: every page is loaded lazily into its own chunk (`src/utils/lazyRoute.ts`)
- Dark/light theme via CSS custom properties and `prefers-color-scheme` (`src/index.css`)

## Run it

```sh
npm install
npm run dev
```

Other scripts in `package.json`: `npm run build` (type-check + Vite build), `npm run preview`, `npm run lint` (oxlint).

## Key files

| Path | What it does |
| --- | --- |
| `src/main.tsx` | React entry: mounts `<App />` into `#root` under `StrictMode` |
| `src/App.tsx` | Renders `RouterProvider` with the app router |
| `src/router.tsx` | Route config: loaders, actions, lazy components, nested routes |
| `src/types.ts` | Shared `Card`, `Deck`, `DeckSummary`, `Rating` types |
| `src/data/decks.ts` | `localStorage`-backed store; all data mutations live here |
| `src/utils/lazyRoute.ts` | Adapts a static `import()` into a route `lazy` function |
| `src/components/Layout/Layout.tsx` | App shell: header, footer, `Outlet`, navigation loading bar |
| `src/components/LoadingScreen/LoadingScreen.tsx` | Hydration fallback shown while a lazy route chunk loads |
| `src/components/RouteError/RouteError.tsx` | Route-level error UI via `useRouteError` |
| `src/pages/*/` | Five pages, each co-locating its component, loader, action, and CSS |
| `src/pages/StudyPage/StudyPage.tsx` | The only page using component state (`useState`) for the flip/rating flow |

## Architecture

Routing is the backbone. `createBrowserRouter` (`src/router.tsx`) defines a root `Layout` with nested children: `/decks`, `/decks/new`, `/decks/:deckId`, `/decks/:deckId/study`, and a catch-all 404. Pages never call the store directly; data arrives from route loaders via `useLoaderData`, and mutations run through route actions submitted with `<Form>` or `useFetcher`. The `localStorage` store in `src/data/decks.ts` stands in for a server API.

```
src/
  main.tsx
  App.tsx
  router.tsx
  types.ts
  data/
    decks.ts
  utils/
    lazyRoute.ts
  components/
    Layout/        Layout.tsx + layout.css
    LoadingScreen/ LoadingScreen.tsx
    RouteError/    RouteError.tsx
  pages/
    DeckListPage/    DeckListPage.tsx + loader.ts + action.ts
    DeckDetailPage/  DeckDetailPage.tsx + loader.ts + action.ts
    NewDeckPage/     NewDeckPage.tsx + action.ts
    StudyPage/       StudyPage.tsx + loader.ts
    NotFoundPage/    NotFoundPage.tsx
```

## Docs

See `docs/BUILDING.md` for a basics-to-advanced walkthrough of how this app is built.
