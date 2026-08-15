import { Link, useParams } from 'react-router'
import { getProduct } from '../../data/products'
import { useOrders } from '../../hooks/useOrders'
import { formatCurrency } from '../../utils/format'
import './confirmation-page.css'

function ConfirmationPage() {
  const { orderId } = useParams()
  const { getOrder } = useOrders()
  const order = orderId ? getOrder(orderId) : undefined

  if (!order) {
    return (
      <div className="confirmation-page__missing">
        <h1>Order not found</h1>
        <p>We couldn’t find that order. It may not have been placed in this browser.</p>
        <Link to="/products">Continue shopping</Link>
      </div>
    )
  }

  return (
    <div className="confirmation-page">
      <div className="confirmation-page__hero">
        <span className="confirmation-page__check" aria-hidden="true">
          ✓
        </span>
        <h1 className="confirmation-page__title">Order confirmed</h1>
        <p className="confirmation-page__thanks">
          Thanks, {order.customer.name}! Your order is on its way to:
        </p>
        <p className="confirmation-page__address">{order.customer.address}</p>
        <p className="confirmation-page__id">
          Order {order.id.slice(0, 8).toUpperCase()} ·{' '}
          {new Date(order.createdAt).toLocaleDateString()}
        </p>
      </div>

      <ul className="confirmation-page__items">
        {order.items.map((item) => {
          const product = getProduct(item.productId)
          if (!product) return null
          return (
            <li key={item.productId} className="confirmation-page__item">
              <span>
                {product.name} <span className="confirmation-page__qty">×{item.quantity}</span>
              </span>
              <span>{formatCurrency(product.price * item.quantity)}</span>
            </li>
          )
        })}
      </ul>

      <dl className="confirmation-page__totals">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatCurrency(order.amounts.subtotal)}</dd>
        </div>
        {order.amounts.discount > 0 && (
          <div>
            <dt>Discount (10%)</dt>
            <dd>−{formatCurrency(order.amounts.discount)}</dd>
          </div>
        )}
        <div>
          <dt>Tax</dt>
          <dd>{formatCurrency(order.amounts.tax)}</dd>
        </div>
        <div className="confirmation-page__grand">
          <dt>Total</dt>
          <dd>{formatCurrency(order.amounts.total)}</dd>
        </div>
      </dl>

      <Link to="/products" className="confirmation-page__cta">
        Continue shopping
      </Link>
    </div>
  )
}

export default ConfirmationPage
