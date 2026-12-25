
import {
  ShoppingCart,
  Search,
  UserRound,
  Menu,
  Store,
} from 'lucide-react'

interface NavbarProps {
  cartCount: number
  onCartClick: () => void
}

function Navbar({ cartCount, onCartClick }: NavbarProps) {
  return (
    <header className="navbar">
      <div className="navbar-container">
        <a href="/" className="brand">
          <div className="brand-icon">
            <Store size={22} />
          </div>
          <span>Shop<span className="brand-highlight">Sphere</span></span>
        </a>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#products">Shop</a>
          <a href="#categories">Categories</a>
          <a href="#about">About</a>
        </nav>

        <div className="nav-actions">
          <button className="icon-button" aria-label="Search">
            <Search size={20} />
          </button>

          <button className="icon-button" aria-label="Account">
            <UserRound size={20} />
          </button>

          <button
            className="cart-button"
            aria-label={`Shopping cart with ${cartCount} items`}
            onClick={onCartClick}
          >
            <ShoppingCart size={20} />
            <span>Cart</span>
            <span className="cart-count">{cartCount}</span>
          </button>
        </div>

        <button className="mobile-menu" aria-label="Open menu">
          <Menu size={24} />
        </button>
      </div>
    </header>
  )
}

export default Navbar
