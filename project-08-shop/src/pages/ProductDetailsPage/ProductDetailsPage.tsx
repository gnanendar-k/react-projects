import { useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { getProduct, PRODUCTS } from '../../data/products'
import { formatCurrency } from '../../utils/format'
import { useCart } from '../../hooks/useCart'
import Artwork from '../../components/Artwork/Artwork'
import ProductGrid from '../../components/ProductGrid/ProductGrid'
import './product-details-page.css'

function ProductDetailsPage() {
  const { id } = useParams()
  const product = getProduct(Number(id))
  const { dispatch } = useCart()

  const related = useMemo(() => {
    if (!product) return []
    return PRODUCTS.filter(
      (candidate) =>
        candidate.category === product.category && candidate.id !== product.id,
    ).slice(0, 3)
  }, [product])

  if (!product) {
  return (
      <div className="product-details-page__missing">
        <h1>Product not found</h1>
        <p>The product you’re looking for doesn’t exist.</p>
        <Link to="/products">Back to products</Link>
      </div>
    )
  }

  return (
    <div className="product-details-page">
      <Link to="/products" className="product-details-page__back">
        ← Back to products
      </Link>

      <div className="product-details-page__body">
        <Artwork hue={product.hue} label={product.name} size="large" />

        <div className="product-details-page__info">
          <p className="product-details-page__category">{product.category}</p>
          <h1 className="product-details-page__name">{product.name}</h1>
          <p className="product-details-page__price">{formatCurrency(product.price)}</p>
          <p className="product-details-page__description">{product.description}</p>

          <button
            type="button"
            className="product-details-page__add"
            onClick={() => dispatch({ type: 'added', productId: product.id })}
          >
            Add to cart
          </button>
        </div>
      </div>

      {related.length > 0 && (
        <section className="product-details-page__related">
          <h2 className="product-details-page__related-title">You might also like</h2>
          <ProductGrid products={related} emptyMessage="" />
        </section>
      )}
    </div>
  )
}

export default ProductDetailsPage
