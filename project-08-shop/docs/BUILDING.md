# Building Nova Market — from basics to advanced

Nova Market (`project-08-shop`) is a client-side store with no backend: a static product catalog, a cart that survives reloads, a checkout form, and an order-confirmation flow. It is a practical tour through the React roadmap: components and props (basics), state and events (intermediate), then the patterns that scale — reducers, context, derived state, URL state, persistence and lazy routing (advanced). Everything below is real code from this repo; read it in order: `src/data/products.ts`, `src/components/…`, then `src/state/…`, `src/context/…` and `src/router.tsx`.

## 1. Basics — the foundation

The app mounts a single `<App />` into `#root` (the element in `index.html`), wrapped in `StrictMode` (`src/main.tsx`):

```tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

`App` composes the two top-level pieces — the cart context provider and the router (`src/App.tsx`):

```tsx
function App() {
  return (
    <CartProvider>
      <RouterProvider router={router} />
    </CartProvider>
  )
}
```

There is no API. `src/data/products.ts` exports a typed array of 12 `Product` objects (prices in integer cents, plus a `hue` used for artwork) and builds a `Map` index for lookups: `const byId = new Map(PRODUCTS.map((product) => [product.id, product]))`. The `Product` shape lives in `src/types.ts`; shared domain types are defined once and imported everywhere — that is the point of TypeScript here.

`ProductCard` takes a single `product` prop and renders it. It is a pure component — no state, no side effects (`src/components/ProductCard/ProductCard.tsx`):

```tsx
function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-card__link">
        <Artwork hue={product.hue} label={product.name} />
        <p className="product-card__price">{formatCurrency(product.price)}</p>
      </Link>
    </article>
  )
}
```

Props are read-only and formatting is delegated to a helper rather than done inline. `ProductGrid` renders the collection with `products.map((product) => <li key={product.id}><ProductCard product={product} /></li>)`, using `product.id` as a stable key so React reconciles the list correctly when the array changes (filtering, sorting, search).

## 2. State and interaction

Checkout is the clearest `useState` example: three fields, plus `errors` and `submitting` (`src/pages/CheckoutPage/CheckoutPage.tsx`):

```tsx
const [name, setName] = useState('')
const [email, setEmail] = useState('')
const [address, setAddress] = useState('')
const [errors, setErrors] = useState<FormErrors>({})
const [submitting, setSubmitting] = useState(false)
```

Each input is controlled: its `value` comes from state and `onChange` writes it back. `handleSubmit` prevents the default browser submit, validates, and — when valid — builds an `Order`, simulates a network round-trip with `window.setTimeout`, then clears the cart and navigates:

```tsx
window.setTimeout(() => {
  addOrder(order)
  dispatch({ type: 'cleared' })
  navigate(`/order-confirmation/${order.id}`)
}, 600)
```

This is the whole user-triggered interaction cycle: event -> state update -> re-render.

The cart badge count and subtotal are not stored separately — they are derived from the cart whenever it changes, so the two can never disagree (`src/context/CartProvider.tsx`):

```tsx
const value = useMemo(() => {
  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = cartSubtotal(cart.items, PRODUCTS)
  return { cart, dispatch, itemCount, subtotal }
}, [cart])
```

## 3. Deeper patterns

**Pure reducer.** All cart mutations go through one pure function, `cartReducer`, which takes state and an action and returns the next state. Each case returns a new object instead of mutating (`src/state/cartReducer.ts`):

```ts
case 'added': {
  const existing = state.items.find((item) => item.productId === action.productId)
  if (existing) {
    return {
      items: state.items.map((item) =>
        item.productId === action.productId
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      ),
    }
  }
  return { items: [...state.items, { productId: action.productId, quantity: 1 }] }
}
```

The actions are a typed union (`added` / `removed` / `quantity-set` / `cleared`) in `src/types.ts`; `quantity-set` clamps its input (`Math.max(1, Math.floor(action.quantity))`), and `CartProvider` wires the reducer up with `useReducer(cartReducer, undefined, loadCart)`.

**Context without prop drilling.** The provider publishes a typed value object through `CartContext` (`src/context/cartContext.ts`). Consumers read it with `useCart`, which throws a helpful error if used outside the provider (`src/hooks/useCart.ts`):

```tsx
export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
```

`Layout` uses it just for the badge count (`src/components/Layout/Layout.tsx`), `CartPage` for the item list, `ProductDetailsPage` for `dispatch` — each component takes only what it needs.

**Persistence.** In `CartProvider`, lazy initialization reads storage and a `useEffect` writes it back on every change:

```tsx
const [cart, dispatch] = useReducer(cartReducer, undefined, loadCart)

useEffect(() => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
  } catch {
    // Storage unavailable (private mode / quota): fail silently.
  }
}, [cart])
```

That idea is extracted into a reusable hook, `useLocalStorageState` (`src/hooks/useLocalStorageState.ts`), then reused for order history (`src/hooks/useOrders.ts`): `const [orders, setOrders] = useLocalStorageState<Order[]>('orders', [])`. The pattern: build it inline where the need appears, then generalize once a second use arrives.

**Pricing separated from components.** Discount, tax and total live in `src/state/pricing.ts`, driven by constants:

```ts
export const DISCOUNT_THRESHOLD = 10000 // cents — spend $100+
export const DISCOUNT_RATE = 0.1
export const TAX_RATE = 0.08

export function computeAmounts(subtotal: number): Amounts {
  const discount =
    subtotal >= DISCOUNT_THRESHOLD ? Math.round(subtotal * DISCOUNT_RATE) : 0
  const taxable = subtotal - discount
  const tax = Math.round(taxable * TAX_RATE)
  return { subtotal, discount, tax, total: taxable + tax }
}
```

Both `CartPage` and `CheckoutPage` call `computeAmounts(subtotal)` and get the same numbers — one definition, many callers, all in integer cents to avoid floating-point drift.

**URL as state.** Products browsing stores search, category and sort in the URL via `useSearchParams` (`src/pages/ProductsPage/ProductsPage.tsx`), so the view is shareable and survives reloads:

```tsx
const [searchParams, setSearchParams] = useSearchParams()
const query = searchParams.get('q') ?? ''
const category = searchParams.get('category') ?? 'All'
const sort = searchParams.get('sort') ?? 'featured'
```

Filtering, search and sorting reduce to one derived computation in `useMemo`, keyed on the three URL values:

```tsx
const visibleProducts = useMemo(() => {
  const q = query.trim().toLowerCase()
  let products = PRODUCTS.filter(
    (product) =>
      (category === 'All' || product.category === category) &&
      (q === '' || product.name.toLowerCase().includes(q)),
  )
  return products
}, [query, category, sort])
```

`updateParams` is a small helper that deletes empty values from the URL instead of leaving dangling `?category=` parameters.

## 4. Architecture and data flow

State lives in the cart context and in `useOrders`; components render from it; interactions dispatch actions; derived values (`itemCount`, `subtotal`, `amounts`, `visibleProducts`) are computed from it. Nothing mutates shared data outside a reducer or setter — one-way data flow.

`src/router.tsx` defines the route table with `createBrowserRouter`. A single `Layout` holds the header and the `<Outlet />` where matched pages render:

```tsx
export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    hydrateFallbackElement: <LoadingScreen />,
    errorElement: <RouteError />,
    children: [
      { index: true, lazy: lazyRoute(() => import('./pages/HomePage/HomePage')) },
      { path: 'products', lazy: lazyRoute(() => import('./pages/ProductsPage/ProductsPage')) },
      // 'products/:id', 'cart', 'checkout', 'order-confirmation/:orderId', '*' — same pattern
    ],
  },
])
```

Pages read route params with `useParams` (`ProductDetailsPage` turns `:id` into a product lookup; `ConfirmationPage` looks up `:orderId` in stored orders), navigate with `Link` / `NavLink`, and redirect with `Navigate` (`CheckoutPage` sends an empty cart back to `/cart`).

`lazyRoute` (`src/utils/lazyRoute.ts`) adapts a static dynamic import into a React Router `lazy` function:

```ts
export function lazyRoute(loader: () => Promise<{ default: ComponentType }>) {
  return async () => {
    const { default: Component } = await loader()
    return { Component }
  }
}
```

Because the import path stays static, Vite splits each page into its own chunk. The `hydrateFallbackElement: <LoadingScreen />` renders while a chunk loads, and `errorElement: <RouteError />` handles load/render failures with a friendly message.

## 5. Taking it further

- **Backend integration.** Products and orders are local. Swap `getProduct`/`PRODUCTS` for a fetch-based loader (React Router's `loader` functions are the natural place), and post the order in `CheckoutPage` instead of the simulated `setTimeout`.
- **Route loaders and actions.** Today pages derive everything from static data and context; `loader`/`action` functions would move data fetching and the order submit out of components entirely.
- **Form state at scale.** `CheckoutPage` manages five `useState` fields manually; a single form-state object plus a `validate` reducer would reduce repetition as forms grow.
- **More robust persistence.** `useLocalStorageState` and `CartProvider` read/write JSON with `try/catch`; schema validation on read would protect against stale or corrupted data.
- **Back/forward-aware UI.** Browsing state already lives in the URL; the `updateParams(..., replace)` flag on the search input is a first taste of when you do — and do not — want history entries.

None of these are needed to run the store today; they are the levers you would pull as the app grows past the scope of this learning project.
