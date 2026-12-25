
import { useEffect, useState }
from 'react'
import {
  ArrowRight,
  ShoppingBag,
  Truck,
  ShieldCheck,
  RefreshCw,
  Package,
  ShoppingCart,
} from 'lucide-react'

import Navbar from './components/Navbar'
import ProductGrid from './components/ProductGrid'
import CartDrawer from './components/CartDrawer'

import { getProducts } from './services/productService'
import type { Product, CartItem } from './types/product'

import './App.css'

function App() {
  const [products, setProducts] = useState<Product[]>([])
const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [cart, setCart] = useState<CartItem[]>(() => {
  try {
    const savedCart = localStorage.getItem('shopsphere_cart_v1')

    if (!savedCart) return []

    const parsedCart: unknown = JSON.parse(savedCart)

    if (!Array.isArray(parsedCart)) return []

    return parsedCart.filter(
      (item): item is CartItem =>
        item !== null &&
        typeof item === 'object' &&
        typeof item.id === 'number' &&
        typeof item.name === 'string' &&
        typeof item.price === 'number' &&
        typeof item.category === 'string' &&
        typeof item.quantity === 'number' &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
    )
  } catch {
    console.error('Unable to restore saved cart')
    return []
  }
})
  const [cartOpen, setCartOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
const [sortOption, setSortOption] = useState('default')

    // Load products from the backend.
  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true)
        const data = await getProducts()
        setProducts(data)
        setError('')
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to load products'
        )
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [])

  // Save cart whenever its contents change.
  useEffect(() => {
    localStorage.setItem(
      'shopsphere_cart_v1',
      JSON.stringify(cart)
    )
  }, [cart])

  // Add product or increase its existing quantity.
  function addToCart(product: Product) {
    setCart((currentCart) => {
      const existingItem = currentCart.find(
        (item) => item.id === product.id
      )

      if (existingItem) {
        return currentCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [...currentCart, { ...product, quantity: 1 }]
    })
  }

  // Increase quantity.
  function increaseQuantity(id: number) {
    setCart((currentCart) =>
      currentCart.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    )
  }

  // Decrease quantity or remove item when it reaches zero.
  function decreaseQuantity(id: number) {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  // Remove product completely.
  function removeFromCart(id: number) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.id !== id)
    )
  }

  // Total number of individual units in cart.
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  )
// Get unique product categories.
const categories = [
  'All',
  ...Array.from(new Set(products.map((product) => product.category))),
]

// Filter products by search and category.
const filteredProducts = products.filter((product) => {
  const matchesSearch = product.name
    .toLowerCase()
    .includes(searchQuery.trim().toLowerCase())

  const matchesCategory =
    selectedCategory === 'All' ||
    product.category === selectedCategory

  return matchesSearch && matchesCategory
})
const sortedProducts = [...filteredProducts].sort((a, b) => {
  switch (sortOption) {
    case 'price-low-high':
      return a.price - b.price

    case 'price-high-low':
      return b.price - a.price

    case 'name-a-z':
      return a.name.localeCompare(b.name)

    default:
      return 0
  }
})
  return (
    <>
      <Navbar
        cartCount={cartCount}
        onCartClick={() => setCartOpen(true)}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onIncrease={increaseQuantity}
        onDecrease={decreaseQuantity}
        onRemove={removeFromCart}
      />

      <main>
        <section className="hero-section" id="home">
          <div className="hero-content">
            <span className="hero-tag">WELCOME TO SHOPSPHERE</span>

            <h1>
              Everything you need.
              <br />
              <span>All in one place.</span>
            </h1>

            <p>
              Discover quality products, explore new possibilities
              and enjoy a smarter shopping experience.
            </p>

            <a href="#products" className="hero-button">
              Explore Products <ArrowRight size={18} />
            </a>
          </div>

          <div className="hero-visual">
            <div className="hero-circle">
              <ShoppingBag size={130} strokeWidth={1} />
            </div>

            <div className="hero-floating-card">
              <Truck size={22} />
              <div>
                <strong>Easy Shopping</strong>
                <span>Everything in one place</span>
              </div>
            </div>
          </div>
        </section>

        <section className="benefits-section">
          <div className="benefit">
            <Truck size={24} />
            <div>
              <strong>Fast Delivery</strong>
              <span>Convenient shopping</span>
            </div>
          </div>

          <div className="benefit">
            <ShieldCheck size={24} />
            <div>
              <strong>Secure Shopping</strong>
              <span>Protected experience</span>
            </div>
          </div>

          <div className="benefit">
            <RefreshCw size={24} />
            <div>
              <strong>Easy Returns</strong>
              <span>Hassle-free support</span>
            </div>
          </div>
        </section>

        <section className="products-section" id="products">
{selectedProduct ? (
  <div className="product-detail-page">
    <button
      className="back-to-products"
      onClick={() => setSelectedProduct(null)}
    >
      ← Back to Products
    </button>

    <div className="product-detail-content">
      <div className="product-detail-image">
        <Package size={120} strokeWidth={1.2} />
      </div>

      <div className="product-detail-info">
        <span className="product-category">
          {selectedProduct.category}
        </span>
<span className="product-availability">
  <span className="availability-dot"></span>
  In Stock
</span>

        <span className="product-id">
          PRODUCT #{selectedProduct.id}
        </span>

        <h2>{selectedProduct.name}</h2>

        <p className="product-detail-description">
  {selectedProduct.description || 'More details coming soon.'}
</p>
<div className="product-specifications">
  <h3>Product Information</h3>

  <div className="specification-row">
    <span>Product ID</span>
    <strong>#{selectedProduct.id}</strong>
  </div>

  <div className="specification-row">
    <span>Category</span>
    <strong>{selectedProduct.category}</strong>
  </div>

  <div className="specification-row">
    <span>Availability</span>
    <strong className="in-stock-text">In Stock</strong>
  </div>
</div>

        <h3>
          ₹{selectedProduct.price.toLocaleString('en-IN')}
        </h3>

        <button
          className="add-cart-button"
          onClick={() => addToCart(selectedProduct)}
        >
          <ShoppingCart size={18} />
          Add to Cart
        </button>
      </div>
    </div>
  </div>
) : (
  <>
          <div className="section-heading">
            <div>
              <span className="section-tag">OUR COLLECTION</span>
              <h2>Explore Products</h2>
              <p>Find something you'll love.</p>
            </div>

            <span className="product-total">
              {products.length} Products
            </span>
          </div>

          {loading && (
            <p className="status-message">Loading products...</p>
          )}

          {error && (
            <div className="error-message">
              <p>{error}</p>
              <p>Make sure the ShopSphere backend is running on port 5000.</p>
            </div>
          )}

          {!loading && !error && (
  <>

<div className="product-filters">
  <input
    type="search"
    placeholder="Search products..."
    value={searchQuery}
    onChange={(event) => setSearchQuery(event.target.value)}
    aria-label="Search products"
  />

  <select
    value={selectedCategory}
    onChange={(event) => setSelectedCategory(event.target.value)}
    aria-label="Filter by category"
  >
    {categories.map((category) => (
      <option key={category} value={category}>
        {category === 'All' ? 'All Categories' : category}
      </option>
    ))}
  </select>

  <select
    value={sortOption}
    onChange={(event) => setSortOption(event.target.value)}
    aria-label="Sort products"
  >
    <option value="default">Default Sorting</option>
    <option value="price-low-high">Price: Low to High</option>
    <option value="price-high-low">Price: High to Low</option>
    <option value="name-a-z">Name: A to Z</option>
  </select>
</div>

<p className="filter-results">
  Showing {sortedProducts.length} of {products.length} products
</p>

<ProductGrid
  products={sortedProducts}
  onAddToCart={addToCart}
  onViewDetails={(product) => setSelectedProduct(product)}
/>
      </>
  )}
  </>
)}
</section>
      </main>

      <footer className="footer" id="about">
        <div className="footer-brand">ShopSphere</div>
        <p>Built with React, TypeScript, Node.js and PostgreSQL.</p>
        <span>© 2026 ShopSphere. All rights reserved.</span>
      </footer>
    </>
  )
}

export default App
