import { createContext } from 'react'
import type { Dispatch } from 'react'
import type { CartAction, CartState } from '../types'

export interface CartContextValue {
  cart: CartState
  dispatch: Dispatch<CartAction>
  itemCount: number
  subtotal: number
}

export const CartContext = createContext<CartContextValue | null>(null)
