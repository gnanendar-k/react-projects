# Building GitHub Profile - from basics to advanced

This single-page React app fetches a GitHub user's profile and repositories from the GitHub REST API and renders them. It is a good checkpoint on a beginner-to-advanced roadmap: components, props and state (basics), effects and async work (intermediate), custom hooks, caching and cleanup (advanced).

Stack (from `package.json`): React 19 + TypeScript + Vite, linted with oxlint. Scripts: `npm run dev`, `npm run build` (`tsc -b && vite build`), `npm run lint`, `npm run preview`.

## 1. Basics - the foundation

### Entry point: `createRoot` and `StrictMode`

`src/main.tsx` renders `App` into the `#root` element declared in `index.html`:

```tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

`StrictMode` double-invokes effects in development, which is exactly why the fetch hook in section 3 has to clean up after itself.

### A component is a function returning JSX

`App` (in `src/App.tsx`) is a function component, and components compose from smaller ones. `ProfileSkeleton` is defined in the same file and used like any other component:

```tsx
function ProfileSkeleton() {
  return (
    <div className="profile-skeleton" aria-hidden="true">
      ...
    </div>
  )
}
```

### Rendering data from props

The views under `src/components/` receive everything through typed props. `ProfileCard`:

```tsx
function ProfileCard({ user }: ProfileCardProps) {
  ...
  <h2 className="profile-card__name">{user.name ?? user.login}</h2>
  <a className="profile-card__login" href={user.html_url} ...>@{user.login}</a>
```

GitHub fields are nullable (`src/types.ts`), so the component falls back inline with `user.name ?? user.login`. Handling missing data at render time is the normal way to deal with API responses.

### A controlled input

`SearchBar` is a controlled component: it never keeps its own state, reading from `value` and reporting changes through `onChange`, so the parent owns the source of truth:

```tsx
function SearchBar({ value, onChange, onSubmit }: SearchBarProps) {
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit() }}>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <button type="submit" disabled={value.trim() === ''}>Search</button>
    </form>
  )
}
```

`event.preventDefault()` stops the page from reloading on submit. Because `App` can see every keystroke, the debounce and persistence in section 2 become trivial.

## 2. State and interaction

### Multiple pieces of state in `App`

`src/App.tsx` keeps four pieces of UI state:

```tsx
const [lastQuery, setLastQuery] = useLocalStorageState('github-last-query', '')
const [input, setInput] = useState(lastQuery)
const [query, setQuery] = useState(lastQuery)
const [retryKey, setRetryKey] = useState(0)
const { status, profile, error } = useGitHubProfile(query, retryKey)
```

`input` is what is in the search box; `query` is what is actually fetched; `retryKey` re-triggers a failed fetch. Splitting "what the user typed" from "what we search for" is what makes the debounce work.

### Lifting state and passing callbacks

The input state lives in `App` and is passed down to `SearchBar`. On submit, `handleSubmit` commits the search: `setQuery(input.trim())`. Data flows down through props; events flow up through callbacks - one-way data flow.

### Derived data

`RepoList` computes its display list from props with plain array methods:

```tsx
const sorted = [...repos]
  .filter((repo) => !repo.fork)
  .sort((a, b) => b.stargazers_count - a.stargazers_count)
```

`LanguageBreakdown` reduces repos into a `Map` and normalizes each bar against the largest count:

```tsx
const totals = new Map<string, number>()
for (const repo of repos) {
  if (!repo.language) continue
  totals.set(repo.language, (totals.get(repo.language) ?? 0) + 1)
}
...
style={{ width: `${(row.count / max) * 100}%` }}
```

Most "React logic" is just JavaScript over data - components re-run this on every render and stay correct automatically.

### Effects for synchronization

Two `useEffect`s in `App` keep derived state in sync. The first debounces typing - the cleanup calls `clearTimeout`, so each keystroke cancels the previous timer and the query only changes after 450 ms of silence:

```tsx
useEffect(() => {
  const trimmed = input.trim()
  if (trimmed === '') {
    setQuery('')
    return
  }
  const id = window.setTimeout(() => setQuery(trimmed), 450)
  return () => window.clearTimeout(id)
}, [input])
```

The second effect persists the last real query:

```tsx
useEffect(() => {
  if (query !== '') setLastQuery(query)
}, [query, setLastQuery])
```

## 3. Deeper patterns

### Fetching with async/await and the real endpoints

`src/utils/githubApi.ts` defines the actual requests against the public GitHub REST API:

```ts
const userUrl = `https://api.github.com/users/${encodeURIComponent(username)}`
const reposUrl = `${userUrl}/repos?per_page=100&sort=updated`
```

Two calls are made: the user profile at `GET /users/{username}`, and the first 100 repos (most recently updated first). `encodeURIComponent` protects the URL against special characters. The repo call sits in its own `try/catch` because the source comments say "Repos are a nice-to-have; the profile still works without them."

### Turning HTTP statuses into typed errors

`src/types.ts` defines the error shape, and `githubApi.ts` maps HTTP statuses onto it:

```ts
export type ProfileErrorType = 'not-found' | 'rate-limit' | 'network'
export interface ProfileError {
  type: ProfileErrorType
  message: string
}
```

```ts
if (userResponse.status === 403) throw rateLimitError()
if (userResponse.status === 404) throw notFoundError(username)
if (!userResponse.ok) throw networkError()
```

Because the errors are plain objects with a known `type`, the UI can branch on them. In `src/App.tsx` the "Try again" button is hidden for unknown users:

```tsx
{error.type !== 'not-found' && (
  <button onClick={() => setRetryKey((current) => current + 1)}>
    Try again
  </button>
)}
```

### Loading state: a status machine plus a skeleton

`useGitHubProfile` models the whole request lifecycle as four statuses. While loading, `App` renders a skeleton built from plain divs animated with CSS shimmer (`src/App.css`, `.skeleton` and `@keyframes skeleton-shimmer`) instead of a spinner:

```ts
export type ProfileStatus = 'idle' | 'loading' | 'success' | 'error'
```

```tsx
{status === 'loading' && <ProfileSkeleton />}
```

### Cleanup: `AbortController` and an `active` flag

Inside the hook's effect, each run creates a controller and a flag:

```ts
const controller = new AbortController()
let active = true
setState({ status: 'loading', profile: null, error: null })

fetchProfile(name, controller.signal)
  .then((profile) => {
    if (!active) return
    setCachedProfile(name, profile)
    setState({ status: 'success', profile, error: null })
  })
  .catch((error: ProfileError) => {
    if (!active) return
    setState({ status: 'error', profile: null, error })
  })

return () => {
  active = false
  controller.abort()
}
```

When the username changes or the component unmounts, React runs the cleanup: `active = false` makes late `.then`/`.catch` callbacks no-ops (no state update after unmount), and `controller.abort()` cancels the in-flight request. With `StrictMode`'s double-mounting in development, this prevents duplicate or orphaned requests.

### Caching with an in-memory `Map`

`githubApi.ts` keeps a module-level cache keyed by lowercase username:

```ts
const profileCache = new Map<string, GitHubProfile>()
export function getCachedProfile(username: string): GitHubProfile | null {
  return profileCache.get(username.toLowerCase()) ?? null
}
```

The hook checks the cache before fetching, so re-searching a user you already looked at renders instantly with no network call:

```ts
const cached = getCachedProfile(name)
if (cached) {
  setState({ status: 'success', profile: cached, error: null })
  return
}
```

This is only a session cache - refreshing the page loses it (unlike the localStorage-backed query below).

### Persistence with a generic hook

`useLocalStorageState` is a tiny generic wrapper around `useState`. The lazy initializer reads the stored value once; the effect writes on every change; both are wrapped in `try/catch` so the hook is safe when storage is unavailable (private mode, quota):

```ts
export function useLocalStorageState<T>(key: string, initialValue: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw !== null) return JSON.parse(raw) as T
    } catch { ... }
    return typeof initialValue === 'function' ? (initialValue as () => T)() : initialValue
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { ... }
  }, [key, value])
  return [value, setValue] as const
}
```

`App` uses it to remember the last searched query across reloads, and `as const` preserves the array tuple typing.

## 4. Architecture and data flow

File layout:

```
src/
  main.tsx           entry point
  App.tsx            composition root: owns all UI state
  types.ts           shared API types
  hooks/             stateful logic reused by App
  utils/             pure functions and the API client
  components/        presentational components, each with its own CSS
```

Data flow:

1. The user types in `SearchBar`; `onChange` updates `input` in `App`.
2. The debounce effect copies `input` to `query` after 450 ms of silence, or the form submit commits it immediately.
3. The `useGitHubProfile(query, retryKey)` hook resolves `query` into `{ status, profile, error }`, checking the cache first and otherwise fetching through `githubApi.ts`.
4. `App` renders one of four branches: empty state (`idle`), skeleton (`loading`), error panel (`error`), or the profile (`success`).
5. Presentational components render props. Formatting comes from pure helpers in `src/utils/format.ts`, e.g. `formatCount` turns `1234` into `"1.2k"` and `formatUpdated` turns a date into `"3 days ago"`.

Key takeaway: hooks and utils do the hard work; components stay dumb. The cache lives in `githubApi.ts` rather than in component state, so it survives re-renders and is shared across every search in the session.

## 5. Taking it further

The app deliberately stops before several production concerns. Honest next steps, based on what is already here:

- Pagination or infinite scroll. The repo request is hard-coded to `per_page=100&sort=updated`; a real app would follow the API's `Link` header pages or load more on scroll.
- A data-fetching library. `useGitHubProfile` already formalizes caching and request status - TanStack Query is the production-grade version of those ideas.
- Unit tests. The pure functions in `format.ts` and the sorting/filtering logic in `RepoList` and `LanguageBreakdown` are easy first targets for Vitest.
- Routing. There is no router; a repository-detail page would introduce React Router.
- Authentication and rate limits. The app uses the unauthenticated public API (60 requests/hour per IP - the code surfaces this in `rateLimitError`). Adding a token via `VITE_` environment variables would raise the limit.
- Global state. State is fine at the `App` level here; if more views shared the same data, Context or a store would be the next step.

Useful references: the React documentation for hooks, and the GitHub REST API docs (linked in the app header as "API docs", pointing at `https://docs.github.com/rest`).
