import type { CartItem } from '../types'

export interface CartState {
  items: CartItem[]
}

export type CartAction =
  | { type: 'add'; productId: string; quantity: number }
  | { type: 'remove'; productId: string }
  | { type: 'setQuantity'; productId: string; quantity: number }
  | { type: 'clear' }

export const initialCartState: CartState = { items: [] }

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'add': {
      const existing = state.items.find((item) => item.productId === action.productId)
      if (existing) {
        return {
          items: state.items.map((item) =>
            item.productId === action.productId
              ? { ...item, quantity: item.quantity + action.quantity }
              : item,
          ),
        }
      }
      return {
        items: [
          ...state.items,
          { productId: action.productId, quantity: action.quantity },
        ],
      }
    }
    case 'remove':
      return {
        items: state.items.filter((item) => item.productId !== action.productId),
      }
    case 'setQuantity':
      if (action.quantity <= 0) {
        return {
          items: state.items.filter((item) => item.productId !== action.productId),
        }
      }
      return {
        items: state.items.map((item) =>
          item.productId === action.productId
            ? { ...item, quantity: action.quantity }
            : item,
        ),
      }
    case 'clear':
      return { items: [] }
    default:
      return state
  }
}
