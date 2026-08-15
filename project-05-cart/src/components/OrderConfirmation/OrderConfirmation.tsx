import { useState } from 'react'
import './OrderConfirmation.css'

export interface OrderConfirmationProps {
  onContinue: () => void
}

function OrderConfirmation({ onContinue }: OrderConfirmationProps) {
  const [orderId] = useState(() =>
    Math.random().toString(36).slice(2, 8).toUpperCase(),
  )

  return (
    <section className="confirmation" aria-labelledby="confirmation-title">
      <h1 id="confirmation-title" className="confirmation__title">
        Order confirmed
      </h1>
      <p className="confirmation__order">Order #{orderId}</p>
      <p className="confirmation__text">
        Thanks! Your order is being prepared. A confirmation email is on its way.
      </p>
      <button type="button" className="confirmation__button" onClick={onContinue}>
        Continue shopping
      </button>
    </section>
  )
}

export default OrderConfirmation
