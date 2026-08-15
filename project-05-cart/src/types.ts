export interface Product {
  id: string
  name: string
  /** Price in cents. */
  price: number
  description: string
  category: string
  rating: number
  stock: number
}

export interface CartItem {
  productId: string
  quantity: number
}

export interface CartLine {
  product: Product
  quantity: number
}

export type View = 'catalog' | 'product' | 'cart' | 'checkout' | 'confirmation'
