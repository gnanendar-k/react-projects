import type { CartAction, CartState } from '../types'

export const EMPTY_CART: CartState = { items: [] }

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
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

    case 'removed':
      return { items: state.items.filter((item) => item.productId !== action.productId) }

    case 'quantity-set': {
      const quantity = Math.max(1, Math.floor(action.quantity))
      return {
        items: state.items.map((item) =>
          item.productId === action.productId ? { ...item, quantity } : item,
        ),
      }
    }

    case 'cleared':
      return EMPTY_CART

    default:
      return state
  }
}
