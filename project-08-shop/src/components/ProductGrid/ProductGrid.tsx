import type { Product } from '../../types'
import ProductCard from '../ProductCard/ProductCard'
import './product-grid.css'

interface ProductGridProps {
  products: Product[]
  emptyMessage: string
}

function ProductGrid({ products, emptyMessage }: ProductGridProps) {
  if (products.length === 0) {
    return <p className="product-grid__empty">{emptyMessage}</p>
  }

  return (
    <ul className="product-grid">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  )
}

export default ProductGrid
