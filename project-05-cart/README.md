# Shopping Cart

A React + TypeScript shopping cart demo (built with Vite) that walks through catalog browsing, a product detail view with quantity selection, cart management, discount/tax pricing, and a mock checkout flow.

## Features

- Product catalog grid rendered from static data in `src/data/products.ts`
- Product detail view with quantity picker and "Add to cart" (`src/components/ProductDetails/ProductDetails.tsx`)
- Cart state managed with `useReducer` (`src/state/cartReducer.ts`) supporting `add`, `remove`, `setQuantity`, and `clear`
- Auto-derived pricing in `src/App.tsx`: subtotal, a 10% discount at a $100.00 subtotal, and 8% tax
- Header navigation with a live cart count (`src/components/Header/Header.tsx`)
- Mock checkout form with inline validation (`src/components/Checkout/Checkout.tsx`)
- Order confirmation screen with a generated order id (`src/components/OrderConfirmation/OrderConfirmation.tsx`)
- Prices stored in integer cents and formatted with a shared `formatCurrency` helper (`src/utils/format.ts`)

## Run it

```
npm install
npm run dev
```

## Key files

| Path | What it does |
|---|---|
| `src/main.tsx` | React entry point (`createRoot` + `StrictMode`) |
| `src/App.tsx` | Top-level component; owns cart state, view state, and derived pricing |
| `src/types.ts` | Shared `Product`, `CartItem`, `CartLine`, and `View` types |
| `src/data/products.ts` | Static product catalog (prices in cents) |
| `src/state/cartReducer.ts` | Pure reducer for cart mutations |
| `src/utils/format.ts` | `formatCurrency`: cents to USD string |
| `src/components/Header/Header.tsx` | Brand + navigation with cart count |
| `src/components/ProductCatalog/ProductCatalog.tsx` | Renders the product grid |
| `src/components/ProductCard/ProductCard.tsx` | Single product card (a `<button>`) |
| `src/components/ProductDetails/ProductDetails.tsx` | Detail view with quantity and add-to-cart |
| `src/components/Cart/Cart.tsx` | Cart line list + empty state |
| `src/components/CartItem/CartItem.tsx` | Line row with +/− quantity and remove |
| `src/components/CartSummary/CartSummary.tsx` | Subtotal, discount, tax, total, checkout button |
| `src/components/Checkout/Checkout.tsx` | Mock form with inline validation |
| `src/components/OrderConfirmation/OrderConfirmation.tsx` | Confirmation screen |

## Architecture

`App` is the single source of truth. It holds the cart (`useReducer`), the current screen (`view`), and derives every price it renders with `useMemo` in `src/App.tsx`. Screens are plain components that receive data and callbacks as props, so children never touch the reducer directly.

```
src/
  main.tsx
  App.tsx
  types.ts
  data/products.ts
  state/cartReducer.ts
  utils/format.ts
  components/
    Header/
    ProductCatalog/
    ProductCard/
    ProductDetails/
    Cart/
    CartItem/
    CartSummary/
    Checkout/
    OrderConfirmation/
```

## Docs

See `docs/BUILDING.md` for a basics-to-advanced walkthrough of how the app is built.
