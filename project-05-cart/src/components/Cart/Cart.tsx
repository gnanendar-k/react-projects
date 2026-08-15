import type { CartLine } from '../../types'
import CartItem from '../CartItem/CartItem'
import CartSummary from '../CartSummary/CartSummary'
import './Cart.css'

export interface CartProps {
  lines: CartLine[]
  onSetQuantity: (productId: string, quantity: number) => void
  onRemove: (productId: string) => void
  subtotal: number
  discount: number
  tax: number
  total: number
  onCheckout: () => void
}

function Cart({
  lines,
  onSetQuantity,
  onRemove,
  subtotal,
  discount,
  tax,
  total,
  onCheckout,
}: CartProps) {
  if (lines.length === 0) {
    return <p className="cart__empty">Your cart is empty.</p>
  }

  return (
    <section className="cart" aria-labelledby="cart-title">
      <h1 id="cart-title" className="cart__title">
        Your cart
      </h1>
      <ul className="cart__items">
        {lines.map((line) => (
          <CartItem
            key={line.product.id}
            line={line}
            onSetQuantity={onSetQuantity}
            onRemove={onRemove}
          />
        ))}
      </ul>
      <CartSummary
        subtotal={subtotal}
        discount={discount}
        tax={tax}
        total={total}
        onCheckout={onCheckout}
      />
    </section>
  )
}

export default Cart
