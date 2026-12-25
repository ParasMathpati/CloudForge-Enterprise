
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
} from 'lucide-react'

import type { CartItem } from '../types/product'

interface CartDrawerProps {
  isOpen: boolean
  items: CartItem[]
  onClose: () => void
  onIncrease: (id: number) => void
  onDecrease: (id: number) => void
  onRemove: (id: number) => void
}

function CartDrawer({
  isOpen,
  items,
  onClose,
  onIncrease,
  onDecrease,
  onRemove,
}: CartDrawerProps) {
  if (!isOpen) return null

  const totalItems = items.reduce(
    (total, item) => total + item.quantity,
    0
  )

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  return (
    <div className="cart-overlay">
      <button
        className="cart-backdrop"
        onClick={onClose}
        aria-label="Close shopping cart"
      />

      <aside
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
      >
        <div className="cart-header">
          <div>
            <h2 id="cart-title">Shopping Cart</h2>
            <span>{totalItems} items</span>
          </div>

          <button
            className="cart-close"
            onClick={onClose}
            aria-label="Close cart"
          >
            <X size={22} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <ShoppingBag size={55} />
            <h3>Your cart is empty</h3>
            <p>Add some products to get started.</p>
            <button onClick={onClose}>Continue Shopping</button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {items.map((item) => (
                <div className="cart-item" key={item.id}>
                  <div className="cart-item-icon">
                    <ShoppingBag size={25} />
                  </div>

                  <div className="cart-item-info">
                    <h3>{item.name}</h3>
                    <span>
                      ₹{item.price.toLocaleString('en-IN')}
                    </span>

                    <div className="quantity-controls">
                      <button
                        onClick={() => onDecrease(item.id)}
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        <Minus size={14} />
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() => onIncrease(item.id)}
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="cart-item-actions">
                    <strong>
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </strong>

                    <button
                      className="remove-item"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="subtotal-row">
                <span>Subtotal</span>
                <strong>
                  ₹{subtotal.toLocaleString('en-IN')}
                </strong>
              </div>

              <p>Shipping and taxes calculated at checkout.</p>

              <button className="checkout-button" disabled>
                Checkout — Coming Soon
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

export default CartDrawer
