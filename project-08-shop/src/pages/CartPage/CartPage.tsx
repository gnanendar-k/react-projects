import { Link } from 'react-router'
import { getProduct } from '../../data/products'
import { computeAmounts } from '../../state/pricing'
import { formatCurrency } from '../../utils/format'
import { useCart } from '../../hooks/useCart'
import Artwork from '../../components/Artwork/Artwork'
import type { CartItem } from '../../types'
import './cart-page.css'

const MAX_QUANTITY = 99

interface CartLineProps {
  item: CartItem
}

function CartLine({ item }: CartLineProps) {
  const { dispatch } = useCart()
  const product = getProduct(item.productId)

  if (!product) return null

  return (
    <li className="cart-line">
      <Link to={`/products/${product.id}`} className="cart-line__art">
        <Artwork hue={product.hue} label={product.name} />
      </Link>

      <div className="cart-line__info">
        <Link to={`/products/${product.id}`} className="cart-line__name">
          {product.name}
        </Link>
        <span className="cart-line__unit">{formatCurrency(product.price)} each</span>
      </div>

      <div className="cart-line__qty" aria-label={`Quantity of ${product.name}`}>
        <button
          type="button"
          className="cart-line__step"
          aria-label="Decrease quantity"
          disabled={item.quantity <= 1}
          onClick={() =>
            dispatch({
              type: 'quantity-set',
              productId: product.id,
              quantity: item.quantity - 1,
            })
          }
        >
          −
        </button>
        <span className="cart-line__count" aria-live="polite">
          {item.quantity}
        </span>
        <button
          type="button"
          className="cart-line__step"
          aria-label="Increase quantity"
          disabled={item.quantity >= MAX_QUANTITY}
          onClick={() =>
            dispatch({
              type: 'quantity-set',
              productId: product.id,
              quantity: item.quantity + 1,
            })
          }
        >
          +
        </button>
      </div>

      <p className="cart-line__total">{formatCurrency(product.price * item.quantity)}</p>

      <button
        type="button"
        className="cart-line__remove"
        aria-label={`Remove ${product.name} from cart`}
        onClick={() => dispatch({ type: 'removed', productId: product.id })}
      >
        Remove
      </button>
    </li>
  )
}

function CartPage() {
  const { cart, subtotal } = useCart()
  const amounts = computeAmounts(subtotal)

  if (cart.items.length === 0) {
    return (
      <div className="cart-page__empty">
        <h1>Your cart is empty</h1>
        <p>Looks like you haven’t added anything yet.</p>
        <Link to="/products" className="cart-page__cta">
          Browse products
        </Link>
      </div>
    )
  }

  const taxRate = 8

  return (
    <div className="cart-page">
      <h1 className="cart-page__title">Your cart</h1>

      <ul className="cart-page__lines">
        {cart.items.map((item) => (
          <CartLine key={item.productId} item={item} />
        ))}
      </ul>

      <aside className="cart-page__summary" aria-label="Order summary">
        <div className="cart-page__row">
          <span>Subtotal</span>
          <span>{formatCurrency(amounts.subtotal)}</span>
        </div>
        {amounts.discount > 0 && (
          <div className="cart-page__row">
            <span>Discount (10%)</span>
            <span className="cart-page__discount">−{formatCurrency(amounts.discount)}</span>
          </div>
        )}
        <div className="cart-page__row">
          <span>Tax ({taxRate}%)</span>
          <span>{formatCurrency(amounts.tax)}</span>
        </div>
        <div className="cart-page__row cart-page__row--total">
          <span>Total</span>
          <span>{formatCurrency(amounts.total)}</span>
        </div>

        <Link to="/checkout" className="cart-page__checkout">
          Proceed to checkout
        </Link>
      </aside>
    </div>
  )
}

export default CartPage
