# Building Flashcards — from basics to advanced

This walkthrough reconstructs the Flashcards app from the ground up: plain React rendering first, then the advanced patterns this project actually uses — the React Router data layer, route loaders and actions, route-based code splitting, and a simulated async data store. Everything below maps to real files, and the tour is honest: advanced patterns are explained where they exist and called out where they do not.

The project sits at the "data-driven routing" stage of a React learning roadmap. Sections 1-2 cover React basics; sections 3-4 cover framework-level patterns.

## 1. Basics — the foundation

### 1.1 Vite + React + TypeScript bootstrapping

`package.json` provides Vite for dev/build, `tsc -b` for type-checking, oxlint for linting, and three runtime dependencies: `react`, `react-dom`, and `react-router`.

Vite serves `index.html`, which has an empty `#root` div and loads the entry module:

```html
<div id="root"></div>
<script type="module" src="/src/main.tsx"></script>
```

The bootstrap happens in `src/main.tsx` — the standard modern entry. `createRoot` mounts the app and `StrictMode` wraps it to surface bugs in development:

```tsx
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
```

### 1.2 Components are just functions

Every UI unit is a function component returning JSX, like `src/components/LoadingScreen/LoadingScreen.tsx`:

```tsx
function LoadingScreen() {
  return <div className="loading-screen" role="status">Loading…</div>
}
```

### 1.3 Styling with plain CSS

Styling is plain CSS imported per component and co-located next to it (e.g. `src/components/Layout/layout.css`). Global tokens live in `src/index.css` as CSS custom properties, with a dark theme via `prefers-color-scheme`:

```css
:root { --bg: #f6f5f3; --accent: #7c3aed; ... }
@media (prefers-color-scheme: dark) {
  :root { --bg: #16181d; --accent: #a78bfa; ... }
}
```

Class names follow BEM-ish naming like `deck-list-page__title`. No CSS-in-JS or utility framework.

## 2. State and interaction

### 2.1 Component state in the study flow

`src/pages/StudyPage/StudyPage.tsx` is the only file using `useState`. It tracks the current card index, whether the answer is revealed, and the ratings given so far:

```tsx
const [index, setIndex] = useState(0)
const [revealed, setRevealed] = useState(false)
const [ratings, setRatings] = useState<Rating[]>([])
```

Everything else is derived during render — recompute, don't duplicate:

```tsx
const isDone = index >= cards.length
const correctCount = ratings.filter((rating) => rating === 'correct').length
```

Updates use the functional form so consecutive updates never read stale state:

```tsx
function rate(rating: Rating) {
  setRatings((current) => [...current, rating])
  setRevealed(false)
  setIndex((current) => current + 1)
}
```

### 2.2 Event handlers

The study card flips from a click; one `onClick` handles both directions:

```tsx
<button type="button"
  className={`study-card${revealed ? ' study-card--revealed' : ''}`}
  onClick={() => setRevealed((value) => !value)}>
```

Note the deliberate simplicity: `StudyPage` is a single component with local `useState` — no custom hooks or context providers.

## 3. Deeper patterns

### 3.1 The data layer: loaders and actions

The core decision is React Router's data router instead of `useEffect` + state. `src/router.tsx` builds the route tree with `createBrowserRouter`; each route declares a `loader` (read) and an `action` (mutate):

```tsx
export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    hydrateFallbackElement: <LoadingScreen />,
    errorElement: <RouteError />,
    children: [
      { index: true, loader: () => redirect('/decks') },
      { path: 'decks', children: [
        { index: true, loader: deckListLoader, action: deleteDeckAction,
          lazy: lazyRoute(() => import('./pages/DeckListPage/DeckListPage')) },
        ...
```

Loaders are thin wrappers over the data store, e.g. `deckListLoader` in `src/pages/DeckListPage/loader.ts` calls `listDecks()`. A loader can throw an HTTP-style error — `getDeck` in `src/data/decks.ts` throws a `Response` with a 404 status, surfaced through `errorElement`. Components read results with typed `useLoaderData<DeckSummary[]>()`.

### 3.2 Forms that submit to actions

Forms submit directly to a route action via `<Form method="post">`. Inputs stay uncontrolled; the browser serializes their `name` attributes into `FormData`. `src/pages/DeckDetailPage/action.ts` reads that `FormData`, validates, and returns either an errors object or `null`:

```ts
export async function addCardAction({ request, params }: ActionFunctionArgs): Promise<AddCardActionData | null> {
  const formData = await request.formData()
  const front = String(formData.get('front') ?? '')
  const back = String(formData.get('back') ?? '')
  const errors: AddCardActionData['errors'] = {}
  if (front.trim().length === 0) errors.front = 'Enter the front (the prompt).'
  if (Object.keys(errors).length > 0) return { errors }
  await addCard(params.deckId ?? '', { front, back })
  return null
}
```

The page displays returned errors via `useActionData`, the result of the latest action submission. An action can also redirect, as `createDeckAction` in `src/pages/NewDeckPage/action.ts` does: `return redirect(`/decks/${deck.id}`)`.

### 3.3 Background mutations with useFetcher

Deletes must not navigate the user away, and the UI should show which item is pending. `src/pages/DeckListPage/DeckListPage.tsx` uses `useFetcher`, which runs an action without a navigation and then revalidates the route's loaders:

```tsx
<deleteFetcher.Form method="post">
  <input type="hidden" name="deckId" value={deck.id} />
  <button type="submit" ...
    disabled={deleteFetcher.state !== 'idle' && deletingId === deck.id}>Delete</button>
</deleteFetcher.Form>
```

`deletingId` comes from `deleteFetcher.formData?.get('deckId')`. `src/pages/DeckListPage/action.ts` implements the other half — it reads `deckId` from `FormData` and calls `deleteDeck` from the store.

### 3.4 Navigation UI from the data router

`src/components/Layout/Layout.tsx` drives a top loading bar from the router's navigation state and renders child routes through `<Outlet />`:

```tsx
const navigation = useNavigation()
const isNavigating = navigation.state !== 'idle'
...
<div className={`layout__bar${isNavigating ? ' layout__bar--active' : ''}`} aria-hidden="true" />
<main className="layout__main"><Outlet /></main>
```

`ScrollRestoration` restores scroll position across navigations, which normally would require manual work.

### 3.5 Error handling at the route level

`src/components/RouteError/RouteError.tsx` is wired as `errorElement` for the whole tree. It distinguishes router-thrown `Response` objects (like the 404 from `getDeck`) from ordinary `Error`s:

```tsx
const message = isRouteErrorResponse(error)
  ? `${error.status} ${error.statusText}`
  : error instanceof Error ? error.message : 'Something went wrong.'
```

### 3.6 A data store that simulates a server

`src/data/decks.ts` is the persistence layer. A module-level `let decks` array is hydrated from `localStorage` (or seeded demo data), every exported function is `async` with a simulated 250ms latency, and mutations call `persist()`. The comment states the intent:

```ts
// Module-level, localStorage-backed store. In a real app this would be a
// server API; here it simulates one with latency and persistence.
let decks: Deck[] = load()
```

Responses are cloned with `structuredClone` so callers cannot mutate the in-memory store, and ids come from `crypto.randomUUID()`. This store shapes the whole data flow: loaders call `listDecks`/`getDeck`, actions call `createDeck`/`deleteDeck`/`addCard`/`deleteCard`, and after an action the router revalidates loaders so pages re-render with fresh data.

### 3.7 Route-based code splitting

Pages are split into separate chunks using React Router's `lazy` option. `src/utils/lazyRoute.ts` adapts a static dynamic `import()` into a route `lazy` function that returns `{ Component }`:

```ts
export function lazyRoute(loader: () => Promise<{ default: ComponentType }>) {
  return async () => ({ Component: (await loader()).default })
}
```

While a lazy route hydrates, `hydrateFallbackElement: <LoadingScreen />` shows the fallback. This is why loaders and actions stay in statically imported files (`loader.ts`, `action.ts`) while only components are lazy.

## 4. Architecture and data flow

### 4.1 The full request/response cycle

End to end, adding a card:

1. The user submits `<Form method="post">` in `src/pages/DeckDetailPage/DeckDetailPage.tsx`.
2. React Router routes the POST to `addCardAction` in `src/pages/DeckDetailPage/action.ts`.
3. The action validates, calls `addCard` in `src/data/decks.ts`, and returns `null` (or `{ errors }`).
4. The router revalidates the route's loaders — `deckLoader` re-runs `getDeck`.
5. `useLoaderData` delivers the updated deck; `useActionData` delivers the action result.

Because components never mutate the store directly, the flow is unidirectional: action → store → loader → component.

### 4.2 One folder per page

Each page co-locates everything it owns. `DeckDetailPage` is the richest example:

```
src/pages/DeckDetailPage/
  DeckDetailPage.tsx   component + useLoaderData/useActionData/useFetcher
  loader.ts            deckLoader -> getDeck(params.deckId)
  action.ts            addCardAction + AddCardActionData type
  deck-detail-page.css styles
```

Shared domain types live in `src/types.ts`, so `Card`, `Deck`, `DeckSummary`, and `Rating` are reused by the store, loaders, actions, and components without circular imports.

### 4.3 Component inventory and data ownership

- `src/components/Layout/Layout.tsx` — shell: header, footer, `Outlet`, loading bar.
- `src/components/LoadingScreen/LoadingScreen.tsx` — hydration fallback.
- `src/components/RouteError/RouteError.tsx` — route error boundary.
- `src/pages/DeckListPage` — read-only list + `useFetcher` deletes.
- `src/pages/DeckDetailPage` — deck view, add-card form, card deletes.
- `src/pages/NewDeckPage` — create-deck form.
- `src/pages/StudyPage` — local component state, no router data mutations.
- `src/pages/NotFoundPage` — catch-all 404.

The pattern: pages receive data from `useLoaderData`/`useActionData` and communicate mutations through forms and fetchers. The store owns all data.

## 5. Taking it further

The code deliberately notes where production complexity is skipped, so the next steps are grounded in the actual design:

- Replace the simulated store in `src/data/decks.ts` with a real server API — swap the `async` functions for `fetch` calls. Loaders and actions in `src/pages/*` need no changes because they already await an async contract.
- Extract validation: `createDeckAction` and `addCardAction` each hand-roll their own `errors` object. Move that into a small shared module.
- Add review scheduling: `StudyPage` tracks `correct` vs `review` only for a single session in component state. Persisting ratings through an action would allow spaced-repetition logic in `src/data/decks.ts`.
- Extract study logic into a custom hook (`useStudySession`) once `StudyPage` grows; at its current size local `useState` is the right call.
- Consider data libraries (e.g. TanStack Query) only if loaders/actions stop being sufficient; as written, the React Router data layer already centralizes loading, mutating, and error states.
