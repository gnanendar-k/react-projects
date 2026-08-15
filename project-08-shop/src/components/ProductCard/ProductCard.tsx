import { Link } from 'react-router'
import type { Product } from '../../types'
import { formatCurrency } from '../../utils/format'
import Artwork from '../Artwork/Artwork'
import './product-card.css'

interface ProductCardProps {
  product: Product
}

function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-card__link">
        <Artwork hue={product.hue} label={product.name} />
        <div className="product-card__body">
          <h3 className="product-card__name">{product.name}</h3>
          <p className="product-card__meta">{product.category}</p>
          <p className="product-card__price">{formatCurrency(product.price)}</p>
        </div>
      </Link>
    </article>
  )
}

export default ProductCard
