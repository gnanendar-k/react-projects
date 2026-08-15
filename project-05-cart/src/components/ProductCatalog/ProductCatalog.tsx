import type { Product } from '../../types'
import ProductCard from '../ProductCard/ProductCard'
import './ProductCatalog.css'

export interface ProductCatalogProps {
  products: Product[]
  onSelectProduct: (product: Product) => void
}

function ProductCatalog({ products, onSelectProduct }: ProductCatalogProps) {
  return (
    <section className="catalog" aria-labelledby="catalog-title">
      <h1 id="catalog-title" className="catalog__title">
        Products
      </h1>
      <div className="catalog__grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
        ))}
      </div>
    </section>
  )
}

export default ProductCatalog
