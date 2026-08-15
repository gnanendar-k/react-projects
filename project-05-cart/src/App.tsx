import { useMemo, useReducer, useState } from 'react'
import type { Product, View } from './types'
import { PRODUCTS } from './data/products'
import { cartReducer, initialCartState } from './state/cartReducer'
import Header from './components/Header/Header'
import ProductCatalog from './components/ProductCatalog/ProductCatalog'
import ProductDetails from './components/ProductDetails/ProductDetails'
import Cart from './components/Cart/Cart'
import Checkout from './components/Checkout/Checkout'
import OrderConfirmation from './components/OrderConfirmation/OrderConfirmation'
import './App.css'

const DISCOUNT_THRESHOLD = 10000 // $100.00 subtotal
const DISCOUNT_RATE = 0.1
const TAX_RATE = 0.08

function App() {
  const [cart, dispatch] = useReducer(cartReducer, initialCartState)
  const [view, setView] = useState<View>('catalog')
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)

  const productsById = useMemo(
    () => Object.fromEntries(PRODUCTS.map((product) => [product.id, product])),
    [],
  )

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

  const cartCount = useMemo(
    () => cart.items.reduce((sum, item) => sum + item.quantity, 0),
    [cart.items],
  )

  const subtotal = useMemo(
    () => cartLines.reduce((sum, line) => sum + line.product.price * line.quantity, 0),
    [cartLines],
  )

  const discount = subtotal >= DISCOUNT_THRESHOLD ? Math.round(subtotal * DISCOUNT_RATE) : 0
  const tax = Math.round((subtotal - discount) * TAX_RATE)
  const total = subtotal - discount + tax

  const selectedProduct = selectedProductId ? (productsById[selectedProductId] ?? null) : null

  function openProduct(product: Product) {
    setSelectedProductId(product.id)
    setView('product')
  }

  function handleAdd(productId: string, quantity: number) {
    dispatch({ type: 'add', productId, quantity })
  }

  function goCheckout() {
    if (cartCount === 0) return
    setView('checkout')
  }

  function placeOrder() {
    dispatch({ type: 'clear' })
    setView('confirmation')
  }

  return (
    <div className="app">
      <Header cartCount={cartCount} view={view} onNavigate={setView} />
      <main className="app__content">
        {view === 'catalog' && <ProductCatalog products={PRODUCTS} onSelectProduct={openProduct} />}
        {view === 'product' && selectedProduct && (
          <ProductDetails
            product={selectedProduct}
            onBack={() => setView('catalog')}
            onAdd={handleAdd}
          />
        )}
        {view === 'cart' && (
          <Cart
            lines={cartLines}
            onSetQuantity={(productId, quantity) =>
              dispatch({ type: 'setQuantity', productId, quantity })
            }
            onRemove={(productId) => dispatch({ type: 'remove', productId })}
            subtotal={subtotal}
            discount={discount}
            tax={tax}
            total={total}
            onCheckout={goCheckout}
          />
        )}
        {view === 'checkout' && (
          <Checkout onBack={() => setView('cart')} onPlaceOrder={placeOrder} />
        )}
        {view === 'confirmation' && (
          <OrderConfirmation onContinue={() => setView('catalog')} />
        )}
      </main>
    </div>
  )
}

export default App
