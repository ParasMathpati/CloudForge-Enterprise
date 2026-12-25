
import type { Product } from '../types/product'
import ProductCard from './ProductCard'

interface ProductGridProps {
  products: Product[]
  onAddToCart: (product: Product) => void
  onViewDetails: (product: Product) => void
}

function ProductGrid({
  products,
  onAddToCart,
  onViewDetails,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <p className="empty-products">
        No products found. Try another search or category.
      </p>
    )
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  )
}

export default ProductGrid
