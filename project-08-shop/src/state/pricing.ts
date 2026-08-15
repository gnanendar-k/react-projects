import type { Amounts, CartItem, Product } from '../types'

export const DISCOUNT_THRESHOLD = 10000 // cents — spend $100+
export const DISCOUNT_RATE = 0.1
export const TAX_RATE = 0.08

/** Subtotal (before discount and tax) for a cart, in cents. */
export function cartSubtotal(items: CartItem[], products: Product[]): number {
  return items.reduce((sum, item) => {
    const product = products.find((product) => product.id === item.productId)
    return product ? sum + product.price * item.quantity : sum
  }, 0)
}

/** Discount, tax and grand total derived from a subtotal, in cents. */
export function computeAmounts(subtotal: number): Amounts {
  const discount =
    subtotal >= DISCOUNT_THRESHOLD ? Math.round(subtotal * DISCOUNT_RATE) : 0
  const taxable = subtotal - discount
  const tax = Math.round(taxable * TAX_RATE)
  return { subtotal, discount, tax, total: taxable + tax }
}
