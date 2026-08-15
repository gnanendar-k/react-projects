# Nova Market

Nova Market is a client-side demo store built with React 19, TypeScript and React Router — browse, filter and search products, add them to a cart, check out, and see an order confirmation, all without a backend.

## Features

- URL-driven product browsing, category filtering, search and sorting via `useSearchParams` (`src/pages/ProductsPage/ProductsPage.tsx`)
- Product detail pages with "related products" and an add-to-cart action (`src/pages/ProductDetailsPage/ProductDetailsPage.tsx`)
- Persistent cart state via `useReducer`, Context and `localStorage` (`src/context/CartProvider.tsx`, `src/state/cartReducer.ts`)
- Cart math: subtotal, 10% discount over $100, 8% tax, total (`src/state/pricing.ts`)
- Checkout form with client-side validation and a simulated network submit (`src/pages/CheckoutPage/CheckoutPage.tsx`)
- Order history stored in `localStorage`, with a confirmation page per order (`src/hooks/useOrders.ts`, `src/pages/ConfirmationPage/ConfirmationPage.tsx`)
- Lazy-loaded routes with a loading screen, route error boundary and 404 page (`src/router.tsx`, `src/utils/lazyRoute.ts`)
- Offline-safe product artwork generated from a per-product hue (`src/components/Artwork/Artwork.tsx`)
- All prices are integers in cents, formatted with `Intl`-style `toLocaleString` (`src/utils/format.ts`)

## Run it

```sh
npm install
npm run dev
```

Other scripts (from `package.json`): `npm run build` (`tsc -b && vite build`), `npm run lint` (`oxlint`), `npm run preview`.

## Key files

| Path | What it does |
| --- | --- |
| `src/main.tsx` | React entry point; mounts `<App />` in `StrictMode` |
| `src/App.tsx` | Wraps the router in `CartProvider` |
| `src/router.tsx` | `createBrowserRouter` route table with lazy pages and a shared `Layout` |
| `src/types.ts` | Domain types: `Product`, `CartItem`, `CartState`, `CartAction`, `Amounts`, `Order` |
| `src/data/products.ts` | Static catalog of 12 products plus `getProduct` / `getProductsByCategory` |
| `src/context/CartProvider.tsx` | Cart provider: `useReducer` + persistence + derived `itemCount` / `subtotal` |
| `src/state/cartReducer.ts` | Pure reducer for add / remove / quantity-set / clear |
| `src/state/pricing.ts` | Subtotal, discount, tax and total helpers |
| `src/hooks/useLocalStorageState.ts` | Reusable `localStorage`-backed `useState` hook |
| `src/hooks/useOrders.ts` | Order list state plus `addOrder` / `getOrder` |
| `src/hooks/useCart.ts` | Typed access to the cart context, throws outside provider |
| `src/components/Layout/Layout.tsx` | Header, cart badge, `<Outlet />` and footer shell |
| `src/pages/…` | Home, Products, ProductDetails, Cart, Checkout, Confirmation, NotFound pages |

## Architecture

The app is a single-page application. `App.tsx` renders `CartProvider` around a `RouterProvider` (React Router 8). The router in `src/router.tsx` mounts a `Layout` shell with lazy-loaded page routes; every page reads product data from `src/data/products.ts` and cart state from context. Cart updates go through `dispatch` to a pure reducer, while pricing math is derived in `src/state/pricing.ts` and orders are persisted through `useOrders`.

```
src/
├── main.tsx / App.tsx / router.tsx
├── components/   Layout, ProductCard, ProductGrid, Artwork, LoadingScreen, RouteError
├── context/      CartProvider, cartContext
├── data/         products.ts
├── hooks/        useCart, useOrders, useLocalStorageState
├── pages/        Home, Products, ProductDetails, Cart, Checkout, Confirmation, NotFound
├── state/        cartReducer, pricing
├── utils/        lazyRoute, format
└── types.ts
```

## Docs

See [docs/BUILDING.md](docs/BUILDING.md) for a basics-to-advanced walkthrough of how this app is built.
