import type { View } from '../../types'
import './Header.css'

export interface HeaderProps {
  cartCount: number
  view: View
  onNavigate: (view: View) => void
}

function Header({ cartCount, view, onNavigate }: HeaderProps) {
  return (
    <header className="header">
      <button
        type="button"
        className="header__brand"
        onClick={() => onNavigate('catalog')}
      >
        Mini Amazon
      </button>
      <nav className="header__nav">
        <button
          type="button"
          className={`header__nav-item${
            view === 'catalog' || view === 'product' ? ' header__nav-item--active' : ''
          }`}
          onClick={() => onNavigate('catalog')}
        >
          Products
        </button>
        <button
          type="button"
          className={`header__nav-item${
            view === 'cart' || view === 'checkout' ? ' header__nav-item--active' : ''
          }`}
          onClick={() => onNavigate('cart')}
        >
          Cart ({cartCount})
        </button>
      </nav>
    </header>
  )
}

export default Header
