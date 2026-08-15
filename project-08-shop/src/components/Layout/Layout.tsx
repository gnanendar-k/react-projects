import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { useCart } from '../../hooks/useCart'
import './layout.css'

function Layout() {
  const { itemCount } = useCart()

  return (
    <div className="layout">
      <ScrollRestoration />
      <header className="layout__header">
        <Link to="/" className="layout__brand">
          Nova Market
        </Link>
        <nav className="layout__nav" aria-label="Main">
          <NavLink
            to="/products"
            className={({ isActive }) =>
              `layout__link${isActive ? ' layout__link--active' : ''}`
            }
          >
            Products
          </NavLink>
          <NavLink
            to="/cart"
            className={({ isActive }) =>
              `layout__link${isActive ? ' layout__link--active' : ''}`
            }
          >
            Cart
            {itemCount > 0 && <span className="layout__badge">{itemCount}</span>}
          </NavLink>
        </nav>
      </header>

      <main className="layout__main">
        <Outlet />
      </main>

      <footer className="layout__footer">
        <p>Nova Market — a demo store for learning client-side routing.</p>
      </footer>
    </div>
  )
}

export default Layout
