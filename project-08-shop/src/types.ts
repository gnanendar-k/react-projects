export interface Product {
  id: number
  name: string
  category: string
  /** Price in cents. */
  price: number
  description: string
  /** Hue (0-360) used to generate the product artwork gradient. */
  hue: number
}

export interface CartItem {
  productId: number
  quantity: number
}

export interface CartState {
  items: CartItem[]
}

export type CartAction =
  | { type: 'added'; productId: number }
  | { type: 'removed'; productId: number }
  | { type: 'quantity-set'; productId: number; quantity: number }
  | { type: 'cleared' }

export interface Amounts {
  subtotal: number
  discount: number
  tax: number
  total: number
}

export interface Order {
  id: string
  createdAt: string
  customer: {
    name: string
    email: string
    address: string
  }
  items: CartItem[]
  amounts: Amounts
}
