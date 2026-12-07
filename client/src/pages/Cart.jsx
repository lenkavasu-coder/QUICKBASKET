import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import "./Cart.css";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80";

const FREE_DELIVERY_THRESHOLD = 499;
const STANDARD_DELIVERY_FEE = 25;

const Cart = () => {
  const navigate = useNavigate();
  const {
    cartItems,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    cartCount,
    cartTotal,
  } = useCart();

  const subtotal = Number(cartTotal) || 0;
  const deliveryFee =
    cartItems.length === 0
      ? 0
      : subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_FEE;
  const finalTotal = subtotal + deliveryFee;

  const handleCheckout = () => {
    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      navigate("/products");
      return;
    }
    navigate("/checkout");
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-container">
          <div className="cart-empty-card">
            <div className="cart-empty-icon">
              <ShoppingBag size={42} strokeWidth={1.8} />
            </div>
            <span className="cart-empty-badge">QuickBasket Cart</span>
            <h1 className="cart-empty-title">Your basket is empty</h1>
            <p className="cart-empty-text">
              Looks like you haven&apos;t added any groceries yet. Explore fresh
              fruits, vegetables, dairy, and daily essentials.
            </p>
            <button
              type="button"
              className="cart-primary-btn"
              onClick={() => navigate("/products")}
            >
              <span>Continue Shopping</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <div className="cart-header">
          <div>
            <button
              type="button"
              className="cart-back-link"
              onClick={() => navigate("/products")}
            >
              <ArrowLeft size={16} />
              <span>Continue Shopping</span>
            </button>
            <h1 className="cart-title">Your Shopping Cart</h1>
            <p className="cart-subtitle">
              {cartCount} {cartCount === 1 ? "item" : "items"} ready for quick
              delivery
            </p>
          </div>
        </div>

        <div className="cart-layout">
          {/* Left: Cart Items List */}
          <div className="cart-items-list">
            {cartItems.map((item) => {
              const unitPrice = item.sellingPrice ?? item.price ?? 0;
              const qty = item.cartQuantity ?? item.quantity ?? 1;
              const lineSubtotal = unitPrice * qty;

              return (
                <article key={item.id} className="cart-item-card">
                  <div className="cart-item-img-wrap">
                    <img
                      src={item.image || FALLBACK_IMAGE}
                      alt={item.name}
                      className="cart-item-img"
                      onError={(e) => {
                        if (e.currentTarget.src !== FALLBACK_IMAGE) {
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }
                      }}
                    />
                  </div>

                  <div className="cart-item-info">
                    <span className="cart-item-category">{item.category}</span>
                    <h2 className="cart-item-name">{item.name}</h2>
                    {item.quantity && (
                      <p className="cart-item-pack">Pack size: {item.quantity}</p>
                    )}
                    <p className="cart-item-unit-price">
                      Unit price: <strong>₹{unitPrice}</strong>
                    </p>
                  </div>

                  <div className="cart-item-controls">
                    <div
                      className="cart-qty-stepper"
                      role="group"
                      aria-label={`Quantity controls for ${item.name}`}
                    >
                      <button
                        type="button"
                        className="cart-qty-btn"
                        onClick={() => decreaseQuantity(item.id)}
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <Minus size={15} />
                      </button>
                      <span className="cart-qty-value">{qty}</span>
                      <button
                        type="button"
                        className="cart-qty-btn"
                        onClick={() => increaseQuantity(item.id)}
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    <div className="cart-item-subtotal">
                      <span className="subtotal-label">Subtotal</span>
                      <span className="subtotal-amount">₹{lineSubtotal}</span>
                    </div>

                    <button
                      type="button"
                      className="cart-remove-btn"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      <Trash2 size={17} />
                      <span>Remove</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right: Order Summary */}
          <aside className="cart-summary-card" aria-label="Order summary">
            <h2 className="summary-title">Order Summary</h2>

            <div className="summary-row">
              <span>Items ({cartCount})</span>
              <span>₹{subtotal}</span>
            </div>

            <div className="summary-row">
              <span>Delivery Fee</span>
              <span className={deliveryFee === 0 ? "summary-free" : ""}>
                {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
              </span>
            </div>

            <div className="summary-divider" />

            <div className="summary-total-row">
              <span>Estimated Total</span>
              <span className="summary-total-amount">₹{finalTotal}</span>
            </div>

            <button
              type="button"
              className="cart-checkout-btn"
              onClick={handleCheckout}
            >
              Proceed to Checkout
            </button>

            <button
              type="button"
              className="cart-secondary-btn"
              onClick={() => navigate("/products")}
            >
              Continue Shopping
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Cart;