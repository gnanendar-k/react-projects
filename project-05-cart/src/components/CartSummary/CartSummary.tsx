import { formatCurrency } from '../../utils/format'
import './CartSummary.css'

export interface CartSummaryProps {
  subtotal: number
  discount: number
  tax: number
  total: number
  onCheckout: () => void
}

function CartSummary({ subtotal, discount, tax, total, onCheckout }: CartSummaryProps) {
  return (
    <div className="cart-summary">
      <div className="cart-summary__row">
        <span>Subtotal</span>
        <span>{formatCurrency(subtotal)}</span>
      </div>
      {discount > 0 && (
        <div className="cart-summary__row cart-summary__row--discount">
          <span>Discount (10%)</span>
          <span>−{formatCurrency(discount)}</span>
        </div>
      )}
      <div className="cart-summary__row">
        <span>Tax (8%)</span>
        <span>{formatCurrency(tax)}</span>
      </div>
      <div className="cart-summary__row cart-summary__row--total">
        <span>Total</span>
        <span>{formatCurrency(total)}</span>
      </div>
      <button type="button" className="cart-summary__checkout" onClick={onCheckout}>
        Proceed to checkout
      </button>
      {discount === 0 && (
        <p className="cart-summary__hint">
          Add {formatCurrency(10000 - subtotal)} more to unlock a 10% discount.
        </p>
      )}
    </div>
  )
}

export default CartSummary
