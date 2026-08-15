# Building Shopping Cart — from basics to advanced

A walkthrough of the Shopping Cart demo, moving from the bare minimum React concepts up to the slightly less common ones. Every claim maps to a real file in this repo, so open each file next to its section.

## 1. Basics — the foundation

### A Vite + React + TypeScript entry point

The app starts in `index.html`, which only contains a `<div id="root">` and a script tag pointing at `src/main.tsx`. There, React 19's `createRoot` takes over, wrapped in `StrictMode` (a dev-only double-invoker that surfaces bugs):

```tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

### Components are functions that return JSX

Every file under `src/components/` exports a plain function that takes props and returns JSX. `ProductCard` is a good minimal example:

```tsx
function ProductCard({ product, onSelect }: ProductCardProps) {
  return (
    <button type="button" className="product-card" onClick={() => onSelect(product)}>
      <div className="product-card__category">{product.category}</div>
      ...
    </button>
  )
}
```

### Typed props with TypeScript

Each component declares a `Props` interface and imports shared types from `src/types.ts`. For example, `Product`:

```ts
export interface Product {
  id: string
  name: string
  /** Price in cents. */
  price: number
  ...
  stock: number
}
```

Prices are stored in integer cents, not floating-point dollars, to avoid rounding errors. `formatCurrency` in `src/utils/format.ts` converts cents to a USD string for display:

```ts
export function formatCurrency(cents: number): string {
  return (cents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
  })
}
```

### Rendering lists with map and keys

`ProductCatalog` renders the static `PRODUCTS` array from `src/data/products.ts`:

```tsx
{products.map((product) => (
  <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
))}
```

## 2. State and interaction

### useState for local, screen-specific state

`ProductDetails` keeps two local values with `useState`. `quantity` drives the number input and the add-to-cart flow; `added` shows the "Added to cart." feedback message. The input also guards against invalid numbers:

```tsx
const [quantity, setQuantity] = useState(1)
const [added, setAdded] = useState(false)
...
onChange={(event) => {
  const next = Number(event.target.value)
  setQuantity(Number.isFinite(next) ? next : 1)
  setAdded(false)
}}
```

```tsx
const valid =
  name.trim().length > 0 && email.includes('@') && address.trim().length > 0
```

`OrderConfirmation` shows a less common `useState` trick — a lazy initializer that runs only once:

```tsx
const [orderId] = useState(() =>
  Math.random().toString(36).slice(2, 8).toUpperCase(),
)
```

### useReducer for the cart

The cart could be several `useState`s, but it is a set of structured mutations, so `App` uses a reducer from `src/state/cartReducer.ts`. Actions are a discriminated union:

```ts
export type CartAction =
  | { type: 'add'; productId: string; quantity: number }
  | { type: 'remove'; productId: string }
  | { type: 'setQuantity'; productId: string; quantity: number }
  | { type: 'clear' }
```

The reducer is a pure function: same state + same action always yields the same new state, never mutating the old one:

```ts
case 'setQuantity':
  if (action.quantity <= 0) {
    return { items: state.items.filter((item) => item.productId !== action.productId) }
  }
  return {
    items: state.items.map((item) =>
      item.productId === action.productId ? { ...item, quantity: action.quantity } : item,
    ),
  }
```

Two things worth noticing: setting a quantity to 0 removes the line (so `CartItem` never needs special handling), and updates use spread (`...item`) to keep state immutable. `App` wires it up with:

```tsx
const [cart, dispatch] = useReducer(cartReducer, initialCartState)
```

## 3. Deeper patterns

### Derived state with useMemo

`App` does not store totals in state. Instead it derives them from `cart.items` so the numbers can never drift out of sync. `cartLines` joins cart items with their product objects:

```tsx
const cartLines = useMemo(
  () =>
    cart.items
      .map((item) => {
        const product = productsById[item.productId]
        return product ? { product, quantity: item.quantity } : null
      })
      .filter((line): line is { product: Product; quantity: number } => line !== null),
  [cart.items, productsById],
)
```

The `.filter` also acts as a type guard, so `cartLines` is typed as `CartLine[]`. `subtotal`, `cartCount`, and `productsById` are derived the same way, and the remaining pricing is plain math in `App`, using named constants declared at the top of the file:

```tsx
const DISCOUNT_THRESHOLD = 10000 // $100.00 subtotal
const DISCOUNT_RATE = 0.1
const TAX_RATE = 0.08

const discount = subtotal >= DISCOUNT_THRESHOLD ? Math.round(subtotal * DISCOUNT_RATE) : 0
const tax = Math.round((subtotal - discount) * TAX_RATE)
const total = subtotal - discount + tax
```

### Pure helpers are easy to reason about

`ProductCard` and `ProductDetails` both render a rating as stars using the same tiny local helper:

```tsx
function stars(rating: number): string {
  const full = Math.round(rating)
  return '★'.repeat(full) + '☆'.repeat(5 - full)
}
```

It is duplicated in both files rather than shared — a small, honest trade-off. Extracting it to `src/utils/` would be a fine refactor.

## 4. Architecture and data flow

### One parent, many presentational children

The whole app follows "state up, events down". `App` is the only component that owns state:

```tsx
const [cart, dispatch] = useReducer(cartReducer, initialCartState)
const [view, setView] = useState<View>('catalog')
const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
```

The `view` string decides which screen renders:

```tsx
{view === 'catalog' && <ProductCatalog products={PRODUCTS} onSelectProduct={openProduct} />}
{view === 'product' && selectedProduct && (
  <ProductDetails product={selectedProduct} onBack={() => setView('catalog')} onAdd={handleAdd} />
)}
```

```tsx
onSetQuantity={(productId, quantity) => dispatch({ type: 'setQuantity', productId, quantity })}
```

The callbacks that change the screen include a guard so checkout is impossible with an empty cart:

```tsx
function goCheckout() {
  if (cartCount === 0) return
  setView('checkout')
}
```

## 5. Taking it further

This project intentionally skips several real-world concerns. Natural next steps:

- Persistence: cart state lives only in memory. Wrapping `cart` in `localStorage` read/write would keep the cart across reloads.
- Stock enforcement: `ProductDetails` and `CartItem` clamp quantity to `product.stock`, but adding the same product twice from the details view can push the quantity past stock. A reducer-level guard on `add` would fix it.
- Data fetching: products are a static array in `src/data/products.ts`. Swapping in a `fetch` load with loading/error states would make it realistic.
- Routing: screen switching is a `View` string in `App`. React Router would give you real URLs for `/product/:id`, `/cart`, `/checkout`.
- Testing: no test runner is configured. `cartReducer` and `formatCurrency` are pure and would be the easiest first targets for unit tests.
