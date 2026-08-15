import { useEffect, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import { CartContext } from './cartContext'
import { cartReducer, EMPTY_CART } from '../state/cartReducer'
import { cartSubtotal } from '../state/pricing'
import { PRODUCTS } from '../data/products'
import type { CartState } from '../types'

const STORAGE_KEY = 'cart'

function loadCart(): CartState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw !== null) return JSON.parse(raw) as CartState
  } catch {
    // Corrupted or unreadable storage: fall through to the empty cart.
  }
  return EMPTY_CART
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, dispatch] = useReducer(cartReducer, undefined, loadCart)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
    } catch {
      // Storage unavailable (private mode / quota): fail silently.
    }
  }, [cart])

  const value = useMemo(() => {
    const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0)
    const subtotal = cartSubtotal(cart.items, PRODUCTS)
    return { cart, dispatch, itemCount, subtotal }
  }, [cart])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
