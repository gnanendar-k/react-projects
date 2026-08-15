import { useState } from 'react'
import type { Product } from '../../types'
import { formatCurrency } from '../../utils/format'
import './ProductDetails.css'

export interface ProductDetailsProps {
  product: Product
  onBack: () => void
  onAdd: (productId: string, quantity: number) => void
}

function stars(rating: number): string {
  const full = Math.round(rating)
  return '★'.repeat(full) + '☆'.repeat(5 - full)
}

function ProductDetails({ product, onBack, onAdd }: ProductDetailsProps) {
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  function handleAdd() {
    onAdd(product.id, quantity)
    setAdded(true)
  }

  return (
    <section className="product-details" aria-labelledby="product-details-title">
      <button type="button" className="product-details__back" onClick={onBack}>
        ← Back to products
      </button>

      <div className="product-details__body">
        <div className="product-details__info">
          <h1 id="product-details-title" className="product-details__name">
            {product.name}
          </h1>
          <div className="product-details__category">{product.category}</div>
          <div
            className="product-details__rating"
            aria-label={`Rated ${product.rating} of 5`}
          >
            <span aria-hidden="true">{stars(product.rating)}</span>
            <span className="product-details__rating-value">{product.rating}</span>
          </div>
          <p className="product-details__description">{product.description}</p>
          <div className="product-details__price">{formatCurrency(product.price)}</div>
          <div className="product-details__stock">
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </div>
        </div>

        <div className="product-details__buy">
          <label className="product-details__qty-label" htmlFor="product-qty">
            Quantity
          </label>
          <input
            id="product-qty"
            className="product-details__qty"
            type="number"
            min={1}
            max={product.stock}
            value={quantity}
            onChange={(event) => {
              const next = Number(event.target.value)
              setQuantity(Number.isFinite(next) ? next : 1)
              setAdded(false)
            }}
          />
          <button
            type="button"
            className="product-details__add"
            onClick={handleAdd}
            disabled={product.stock === 0 || quantity < 1}
          >
            Add to cart
          </button>
          {added && <p className="product-details__added">Added to cart.</p>}
        </div>
      </div>
    </section>
  )
}

export default ProductDetails
