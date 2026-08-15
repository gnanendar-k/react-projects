import { useState } from 'react'
import type { FormEvent } from 'react'
import './Checkout.css'

export interface CheckoutProps {
  onBack: () => void
  onPlaceOrder: () => void
}

function Checkout({ onBack, onPlaceOrder }: CheckoutProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')

  const valid =
    name.trim().length > 0 && email.includes('@') && address.trim().length > 0

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!valid) return
    onPlaceOrder()
  }

  return (
    <section className="checkout" aria-labelledby="checkout-title">
      <button type="button" className="checkout__back" onClick={onBack}>
        ← Back to cart
      </button>
      <h1 id="checkout-title" className="checkout__title">
        Checkout
      </h1>
      <form className="checkout__form" onSubmit={handleSubmit}>
        <label className="checkout__field">
          <span className="checkout__label">Full name</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className="checkout__field">
          <span className="checkout__label">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label className="checkout__field">
          <span className="checkout__label">Shipping address</span>
          <textarea
            rows={3}
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
        </label>
        <button
          type="submit"
          className="checkout__submit"
          disabled={!valid}
        >
          Place order
        </button>
      </form>
    </section>
  )
}

export default Checkout
