import { Link } from 'react-router'
import { PRODUCTS } from '../../data/products'
import ProductGrid from '../../components/ProductGrid/ProductGrid'
import './home-page.css'

const FEATURED_IDS = [1, 4, 7, 10]

function HomePage() {
  const featured = FEATURED_IDS.map((id) => PRODUCTS.find((product) => product.id === id))

  return (
    <div className="home-page">
      <section className="home-page__hero">
        <h1 className="home-page__title">Everyday tech, thoughtfully made.</h1>
        <p className="home-page__subtitle">
          A small demo store for learning client-side routing with React Router.
        </p>
        <Link to="/products" className="home-page__cta">
          Browse products
        </Link>
      </section>

      <section>
        <h2 className="home-page__heading">Featured</h2>
        <ProductGrid
          products={featured.filter((product) => product !== undefined)}
          emptyMessage="No featured products."
        />
      </section>
    </div>
  )
}

export default HomePage
