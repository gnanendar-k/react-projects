# Building Recipe Book — from basics to advanced

This walkthrough explains how the Recipe Book app is built, in the order a beginner-to-advanced React roadmap would approach it. Everything here is grounded in the actual source files in this repository, so every claim maps to a real file. Read it alongside the code.

You will learn: JSX and components, props and state, hooks, derived data, custom hooks, localStorage persistence, controlled forms with validation, and how to split an app into a sensible component/data/utils architecture.

## 1. Basics — the foundation

### The HTML entry point

`index.html` is a plain HTML shell. It only matters for two things: the `<title>` (what shows in the browser tab) and a single `<div id="root">` that React will render into:

```html
<title>Recipe Book</title>
...
<div id="root"></div>
<script type="module" src="/src/main.tsx"></script>
```

### Bootstrapping React

`src/main.tsx` is the smallest React program there is: find the root node, create a root, render the app. `<StrictMode>` is a development-only wrapper that double-invokes renderers and effects to surface bugs; it has no effect in production builds.

```tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

The `!` after `getElementById` tells TypeScript "this is definitely not null" — the element is guaranteed to exist because it is in `index.html`.

### Types before components

`src/types.ts` defines every shape the app works with before any component is written. A `Recipe` has metadata (`name`, `category`, `difficulty`), timing, an array of `Ingredient`, and `steps`. Enums are string literal unions:

```ts
export type CategoryId = 'breakfast' | 'lunch' | 'dinner' | 'dessert' | 'snack' | 'drink'
export type SortId = 'newest' | 'name' | 'quickest'
```

Because these are unions, TypeScript rejects invalid values at compile time — which is why `Filters` can safely cast a select's string with `event.target.value as SortId` (`src/components/Filters/Filters.tsx`).

### Components are functions that return JSX

Every UI piece is a function component. The smallest one, `RecipeCard`, is defined inside `src/components/RecipeGrid/RecipeGrid.tsx`:

```tsx
function RecipeCard({ recipe, onSelect }: { recipe: Recipe; onSelect: (recipe: Recipe) => void }) {
  return (
    <button type="button" className="recipe-card" onClick={() => onSelect(recipe)}>
      ...
      <h3 className="recipe-card__name">{recipe.name}</h3>
    </button>
  )
}
```

The component receives its data and callbacks as **props** and returns a description of the DOM. React reconciles that against the real DOM on every re-render. There is no direct DOM manipulation anywhere in the app — that is the core idea of React.

## 2. State and interaction

### `useState` for UI state

`App` (`src/App.tsx`) tracks four pieces of UI state. The `formOpen` boolean plus the nullable `editing` value together describe three situations: closed, new-recipe form, edit-recipe form.

```tsx
const [filters, setFilters] = useState<RecipeFilters>(DEFAULT_FILTERS)
const [selectedId, setSelectedId] = useState<string | null>(null)
const [formOpen, setFormOpen] = useState(false)
const [editing, setEditing] = useState<Recipe | null>(null)
```

### Lifting state up

The "New recipe" button lives deep inside `Filters`, but the form lives at the top level in `App`. The state cannot live in `Filters`, so `App` owns it and passes a callback down. `Filters` is a **controlled component**: it renders the current value and reports changes upward instead of keeping its own copy:

```tsx
<input
  type="search"
  value={filters.search}
  onChange={(event) => onChange({ ...filters, search: event.target.value })}
/>
```

The callback updates the parent's state (`onChange={setFilters}` in `App.tsx`), the parent re-renders, and the new value flows back down. State lives up top, changes travel up via callbacks, values travel down via props. This single direction is the pattern called *lifting state up*.

### Deriving values instead of storing them

The filtered list, the selected recipe, and the scale factor are **computed, not stored**. Storing a value that can be derived from other state is a common bug source; this app derives instead:

```tsx
const filtered = filterRecipes(recipes, filters)
const selected = selectedId ? (recipes.find((recipe) => recipe.id === selectedId) ?? null) : null
```

`src/components/RecipeDetail/RecipeDetail.tsx` does the same for scaling — a plain const from two other values:

```tsx
const [servings, setServings] = useState(recipe.servings)
const scale = servings / recipe.servings
```

### Effects that need cleanup

Most of this app needs no `useEffect`. The one genuine effect is listening for the Escape key to close the detail dialog. Because the listener is global, it must be removed when the component unmounts or the prop changes — that is what the returned cleanup function is for:

```tsx
useEffect(() => {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') onClose()
  }
  window.addEventListener('keydown', onKeyDown)
  return () => window.removeEventListener('keydown', onKeyDown)
}, [onClose])
```

The `[onClose]` dependency array re-subscribes only when the callback identity changes. That is why `App` wraps its handlers in `useCallback` — stable callbacks mean this effect does not re-run on every render.

## 3. Deeper patterns

### Pure utility functions for filtering and sorting

`filterRecipes` in `src/utils/recipe.ts` is a pure function: same input, same output, no side effects. Pure functions are easy to test and reason about. It composes `.filter()` calls and a sort lookup table keyed by the `SortId` union:

```ts
const SORTERS: Record<SortId, (a: Recipe, b: Recipe) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  name: (a, b) => a.name.localeCompare(b.name),
  quickest: (a, b) => recipeTotalMinutes(a) - recipeTotalMinutes(b),
}
```

Search matches name, description, *or* any ingredient name — "search" data doesn't have to live in one field:

```ts
if (recipe.name.toLowerCase().includes(query)) return true
if (recipe.description.toLowerCase().includes(query)) return true
return recipe.ingredients.some((ingredient) => ingredient.name.toLowerCase().includes(query))
```

### Parsing plain text into data

The form accepts ingredients as free text, one per line. `parseIngredientLine` in `src/utils/ingredients.ts` turns a line like `1/2 tsp salt` into structured data using a regex and fraction handling:

```ts
const match = /^\s*((?:\d+\/\d+|\d+(?:\.\d+)?))\s*(.*?)\s*$/.exec(trimmed)
...
const [first, ...nameParts] = rest.split(' ')
const name = nameParts.join(' ')
if (name === '') return { name: first, amount, unit: '' }
return { name, amount, unit: first.toLowerCase() }
```

`useMemo` in `src/components/RecipeForm/RecipeForm.tsx` makes sure the parse only reruns when the text actually changes, not on every re-render:

```tsx
const parsedIngredients = useMemo(() => parseIngredientLines(ingredientsText), [ingredientsText])
const invalidIngredientLines = ingredientLines.length - parsedIngredients.length
```

That skipped-line count feeds live validation feedback ("2 read, 1 skipped") before the user ever submits.

### Persistence with a custom hook

`src/hooks/useLocalStorageState.ts` is a generic hook that wraps `useState` and mirrors its value into `localStorage`. The initializer reads storage lazily (inside the function argument to `useState`, so it runs once), and an effect writes the value back on every change:

```ts
const [value, setValue] = useState<T>(() => {
  try {
    const raw = localStorage.getItem(key)
    if (raw !== null) return JSON.parse(raw) as T
  } catch {
    // Corrupted or unreadable storage: fall through to the initial value.
  }
  ...
})
```

The `try/catch` blocks matter: `localStorage` can throw in private-browsing modes or when the quota is exceeded, and the app should never crash over storage. Because the hook is generic (`<T>`), the same logic could back any data type, not just recipes.

### CRUD over persisted state

`src/hooks/useRecipes.ts` composes that hook into a domain API. Immutable updates keep React's reconciliation simple: `addRecipe` builds a new array with spread, `updateRecipe` maps over the array replacing one item, `removeRecipe` filters:

```ts
const removeRecipe = useCallback(
  (recipeId: string) => {
    setRecipes((current) => current.filter((recipe) => recipe.id !== recipeId))
  },
  [setRecipes],
)
```

IDs come from `crypto.randomUUID()` (browser-native, no library needed) and `createdAt` from `new Date().toISOString()`, so sorting by "newest" works even after a reload.

### Conditional rendering and the `key` prop

Modals are conditionally rendered, not routed:

```tsx
{selected && <RecipeDetail ... />}
{formOpen && <RecipeForm key={editing?.id ?? 'new'} initial={editing} ... />}
```

The `key` on `RecipeForm` is a deliberate trick: changing `key` destroys and recreates the component, resetting all local form state whenever the user switches from editing one recipe to another (or to a new one). Without it, the form would keep stale field values.

## 4. Architecture and data flow

### One page, one owner, everything flows down

There is no router and no global state library. The entire data flow is:

1. `main.tsx` renders `App`.
2. `useRecipes()` gives `App` the recipes array and CRUD functions; state is persisted to `localStorage`.
3. `App` derives `filtered` and `selected`, and passes data + callbacks down as props.
4. Leaf components (`Filters`, `RecipeCard`) never own shared state — they receive `value`-style props and report user actions up.

Props interfaces document this contract explicitly, e.g. in `src/components/RecipeDetail/RecipeDetail.tsx`:

```tsx
interface RecipeDetailProps {
  recipe: Recipe
  onEdit: (recipe: Recipe) => void
  onDelete: (recipeId: string) => void
  onClose: () => void
}
```

### Separation by concern

- `src/types.ts` — shared data shapes, no logic.
- `src/data/seed.ts` — static data and label lookups (`CATEGORIES`, `SEED_RECIPES`).
- `src/hooks/` — stateful logic (`useRecipes`, `useLocalStorageState`).
- `src/utils/` — pure functions (`recipe.ts`, `ingredients.ts`).
- `src/components/` — presentational pieces, each with a colocated CSS file.

This mirrors a common professional layout and keeps each piece testable and reusable on its own.

## 5. Taking it further

This project is a strong baseline; here is where the roadmap typically goes next, and what is deliberately *not* implemented here (so don't go looking for it in the code):

- **Routing**: the app has a single URL. Adding react-router would let the detail view live at `/recipes/:id` with a shareable URL instead of `selectedId` state in `App`.
- **Backend sync**: persistence is localStorage-only. Swapping `useLocalStorageState` for a data-fetching layer would make recipes survive across devices and would introduce loading/error states the app currently sidesteps with its try/catch fallbacks.
- **Testing**: `filterRecipes` and `parseIngredientLine` are already pure — ideal first candidates for unit tests.
- **Performance**: at 8 seed recipes, `filterRecipes` runs on every keystroke with no concern. If the collection grew large, `useMemo` around the filtered list would be the next step.

The ideas you practiced here — controlled components, lifting state, deriving data, custom hooks, and separating pure logic from the UI — are the same building blocks that scale up to far larger React applications.
