import type { CartLine } from '../../types'
import { formatCurrency } from '../../utils/format'
import './CartItem.css'

export interface CartItemProps {
  line: CartLine
  onSetQuantity: (productId: string, quantity: number) => void
  onRemove: (productId: string) => void
}

function CartItem({ line, onSetQuantity, onRemove }: CartItemProps) {
  const { product, quantity } = line

  return (
    <li className="cart-item">
      <div className="cart-item__info">
        <div className="cart-item__name">{product.name}</div>
        <div className="cart-item__price">{formatCurrency(product.price)} each</div>
      </div>

      <div className="cart-item__qty">
        <button
          type="button"
          aria-label={`Decrease quantity of ${product.name}`}
          onClick={() => onSetQuantity(product.id, quantity - 1)}
        >
          −
        </button>
        <span className="cart-item__qty-value">{quantity}</span>
        <button
          type="button"
          aria-label={`Increase quantity of ${product.name}`}
          disabled={quantity >= product.stock}
          onClick={() => onSetQuantity(product.id, quantity + 1)}
        >
          +
        </button>
      </div>

      <div className="cart-item__line-total">{formatCurrency(product.price * quantity)}</div>

      <button
        type="button"
        className="cart-item__remove"
        aria-label={`Remove ${product.name} from cart`}
        onClick={() => onRemove(product.id)}
      >
        Remove
      </button>
    </li>
  )
}

export default CartItem
