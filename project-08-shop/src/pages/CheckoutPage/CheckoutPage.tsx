import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useCart } from '../../hooks/useCart'
import { useOrders } from '../../hooks/useOrders'
import { computeAmounts } from '../../state/pricing'
import { formatCurrency } from '../../utils/format'
import type { Order } from '../../types'
import './checkout-page.css'

interface FormErrors {
  name?: string
  email?: string
  address?: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(name: string, email: string, address: string): FormErrors {
  const errors: FormErrors = {}
  if (name.trim().length === 0) errors.name = 'Please enter your name.'
  if (email.trim().length === 0) errors.email = 'Please enter your email.'
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'That email address looks invalid.'
  if (address.trim().length === 0) errors.address = 'Please enter your shipping address.'
  return errors
}

function CheckoutPage() {
  const { cart, dispatch, subtotal } = useCart()
  const { addOrder } = useOrders()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const amounts = computeAmounts(subtotal)

  if (cart.items.length === 0) {
    return <Navigate to="/cart" replace />
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(name, email, address)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const order: Order = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      customer: { name: name.trim(), email: email.trim(), address: address.trim() },
      items: cart.items,
      amounts,
    }

    setSubmitting(true)
    // Simulate a network round-trip so the confirmation feels real.
    window.setTimeout(() => {
      addOrder(order)
      dispatch({ type: 'cleared' })
      navigate(`/order-confirmation/${order.id}`)
    }, 600)
  }

  return (
    <div className="checkout-page">
      <h1 className="checkout-page__title">Checkout</h1>

      <form className="checkout-page__form" onSubmit={handleSubmit} noValidate>
        <label className="checkout-page__field">
          <span className="checkout-page__label">Name</span>
          <input
            type="text"
            value={name}
            autoComplete="name"
            aria-invalid={errors.name ? true : undefined}
            onChange={(event) => setName(event.target.value)}
          />
          {errors.name && <span className="checkout-page__error">{errors.name}</span>}
        </label>

        <label className="checkout-page__field">
          <span className="checkout-page__label">Email</span>
          <input
            type="email"
            value={email}
            autoComplete="email"
            aria-invalid={errors.email ? true : undefined}
            onChange={(event) => setEmail(event.target.value)}
          />
          {errors.email && <span className="checkout-page__error">{errors.email}</span>}
        </label>

        <label className="checkout-page__field">
          <span className="checkout-page__label">Shipping address</span>
          <textarea
            value={address}
            rows={3}
            autoComplete="street-address"
            aria-invalid={errors.address ? true : undefined}
            onChange={(event) => setAddress(event.target.value)}
          />
          {errors.address && <span className="checkout-page__error">{errors.address}</span>}
        </label>

        <button type="submit" className="checkout-page__submit" disabled={submitting}>
          {submitting ? 'Placing order…' : `Place order · ${formatCurrency(amounts.total)}`}
        </button>
      </form>
    </div>
  )
}

export default CheckoutPage
