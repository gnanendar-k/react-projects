import type { Product } from '../../types'
import { formatCurrency } from '../../utils/format'
import './ProductCard.css'

export interface ProductCardProps {
  product: Product
  onSelect: (product: Product) => void
}

function stars(rating: number): string {
  const full = Math.round(rating)
  return '★'.repeat(full) + '☆'.repeat(5 - full)
}

function ProductCard({ product, onSelect }: ProductCardProps) {
  return (
    <button
      type="button"
      className="product-card"
      onClick={() => onSelect(product)}
    >
      <div className="product-card__category">{product.category}</div>
      <h2 className="product-card__name">{product.name}</h2>
      <div className="product-card__rating" aria-label={`Rated ${product.rating} of 5`}>
        <span aria-hidden="true">{stars(product.rating)}</span>
        <span className="product-card__rating-value">{product.rating}</span>
      </div>
      <div className="product-card__price">{formatCurrency(product.price)}</div>
      <div className="product-card__stock">
        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
      </div>
    </button>
  )
}

export default ProductCard
