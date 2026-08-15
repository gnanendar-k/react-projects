import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { CATEGORIES, PRODUCTS } from '../../data/products'
import ProductGrid from '../../components/ProductGrid/ProductGrid'
import './products-page.css'

const SORTS = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'name', label: 'Name A–Z' },
]

function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const query = searchParams.get('q') ?? ''
  const category = searchParams.get('category') ?? 'All'
  const sort = searchParams.get('sort') ?? 'featured'

  function updateParams(updates: Record<string, string | undefined>, replace = false) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [key, value] of Object.entries(updates)) {
          if (value === undefined || value === '') next.delete(key)
          else next.set(key, value)
        }
        return next
      },
      { replace },
    )
  }

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase()
    let products = PRODUCTS.filter(
      (product) =>
        (category === 'All' || product.category === category) &&
        (q === '' || product.name.toLowerCase().includes(q)),
    )

    switch (sort) {
      case 'price-asc':
        products = [...products].sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        products = [...products].sort((a, b) => b.price - a.price)
        break
      case 'name':
        products = [...products].sort((a, b) => a.name.localeCompare(b.name))
        break
    }
    return products
  }, [query, category, sort])

  return (
    <div className="products-page">
      <div className="products-page__header">
        <h1 className="products-page__title">Products</h1>

        <label className="products-page__search">
          <span className="sr-only">Search products</span>
          <input
            type="search"
            placeholder="Search…"
            value={query}
            onChange={(event) => updateParams({ q: event.target.value }, true)}
          />
        </label>
      </div>

      <div className="products-page__filters">
        <div className="products-page__chips" role="group" aria-label="Filter by category">
          {CATEGORIES.map((option) => (
            <button
              key={option}
              type="button"
              className={`products-page__chip${
                category === option ? ' products-page__chip--active' : ''
              }`}
              onClick={() => updateParams({ category: option === 'All' ? undefined : option })}
            >
              {option}
            </button>
          ))}
        </div>

        <label className="products-page__sort">
          <span className="sr-only">Sort products</span>
          <select value={sort} onChange={(event) => updateParams({ sort: event.target.value })}>
            {SORTS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="products-page__count">
        {visibleProducts.length} product{visibleProducts.length === 1 ? '' : 's'}
      </p>

      <ProductGrid
        products={visibleProducts}
        emptyMessage="No products match your search and filters."
      />
    </div>
  )
}

export default ProductsPage
