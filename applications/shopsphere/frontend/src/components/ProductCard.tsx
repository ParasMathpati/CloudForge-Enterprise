
import { ShoppingCart, Package, Eye } from 'lucide-react'
import type { Product } from '../types/product'

interface ProductCardProps {
  product: Product
  onAddToCart: (product: Product) => void
  onViewDetails: (product: Product) => void
}

function ProductCard({
  product,
  onAddToCart,
  onViewDetails,
}: ProductCardProps) {
  return (
    <article className="product-card">
      <div className="product-image">
        <div className="product-image-placeholder">
          <Package size={64} strokeWidth={1.2} />
        </div>
        <span className="product-category">{product.category}</span>
      </div>

      <div className="product-details">
        <span className="product-id">PRODUCT #{product.id}</span>

        <h3>{product.name}</h3>

        <div className="product-card-footer">
          <span className="product-price">
            ₹{product.price.toLocaleString('en-IN')}
          </span>

          <button
            className="add-cart-button"
            onClick={() => onAddToCart(product)}
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingCart size={18} />
            Add
          </button>
        </div>

        <button
          className="view-details-button"
          onClick={() => onViewDetails(product)}
        >
          <Eye size={16} />
          View Details
        </button>
      </div>
    </article>
  )
}

export default ProductCard
