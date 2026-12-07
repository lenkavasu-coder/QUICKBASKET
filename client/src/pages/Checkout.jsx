import React, { useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  ArrowLeft,
  Banknote,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";

import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useOrders } from "../context/OrderContext.jsx";

import "./Checkout.css";

const FREE_DELIVERY_THRESHOLD = 499;
const STANDARD_DELIVERY_FEE = 25;

const Checkout = () => {
  const navigate = useNavigate();

  const { cartItems = [], cartTotal, fetchCart } = useCart();
  const { user } = useAuth();
  const { placeOrder } = useOrders();

  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // Customer enters all delivery details manually.
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    houseNo: "",
    street: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    instructions: "",
  });

  const [errors, setErrors] = useState({});

  // Prepare cart items.
  const items = useMemo(() => {
    return cartItems.map((item, index) => {
      const unitPrice = Number(
        item.sellingPrice ?? item.price ?? item.unitPrice ?? 0
      );

      const quantity = Number(
        item.cartQuantity ?? item.quantity ?? 1
      );

      return {
        id: item.id ?? item._id ?? index,
        name: item.name || "Grocery Item",
        unitPrice,
        quantity,
        itemSubtotal: unitPrice * quantity,
      };
    });
  }, [cartItems]);

  // Calculate order amount.
  const subtotal = items.reduce(
    (total, item) => total + item.itemSubtotal,
    0
  ) || Number(cartTotal) || 0;

  const deliveryFee =
    subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : items.length > 0
      ? STANDARD_DELIVERY_FEE
      : 0;

  const finalTotal = subtotal + deliveryFee;

  const amountNeededForFreeDelivery = Math.max(
    0,
    FREE_DELIVERY_THRESHOLD - subtotal
  );

  // Handle input changes.
  const handleFieldChange = (e) => {
    const { name, value } = e.target;

    let updatedValue = value;

    if (name === "phone") {
      updatedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    if (name === "pincode") {
      updatedValue = value.replace(/\D/g, "").slice(0, 6);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: updatedValue,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Validate customer details.
  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      newErrors.phone = "Enter a valid 10-digit mobile number.";
    }

    if (!formData.houseNo.trim()) {
      newErrors.houseNo = "House/Flat number is required.";
    }

    if (!formData.street.trim()) {
      newErrors.street = "Street/Area is required.";
    }

    if (!formData.city.trim()) {
      newErrors.city = "City is required.";
    }

    if (!formData.state.trim()) {
      newErrors.state = "State is required.";
    }

    if (!/^[1-9]\d{5}$/.test(formData.pincode)) {
      newErrors.pincode = "Enter a valid 6-digit pincode.";
    }

    return newErrors;
  };

  // Place order.
  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (isPlacingOrder) return;

    if (!user || !user.id) {
      alert("Please log in before placing your order.");
      navigate("/login");
      return;
    }

    if (cartItems.length === 0) {
      setErrors({ cart: "Your cart is empty." });
      return;
    }

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setIsPlacingOrder(true);
      setErrors({});

      const createdOrder = await placeOrder({
        deliveryAddress: {
          fullName: formData.fullName.trim(),
          phone: formData.phone.trim(),

          addressLine: [
            formData.houseNo,
            formData.street,
            formData.landmark,
          ]
            .filter((value) => value.trim())
            .join(", "),

          city: formData.city.trim(),
          state: formData.state.trim(),
          pincode: formData.pincode.trim(),
        },

        deliveryInstructions: formData.instructions.trim(),

        paymentMethod: "COD",
      });

      if (!createdOrder || !createdOrder.orderId) {
        throw new Error("Unable to place order. Please try again.");
      }

      await fetchCart();

      navigate("/order-success", {
        state: {
          order: createdOrder,
          orderId: createdOrder.orderId,
        },
      });

    } catch (error) {
      console.error("Order placement failed:", error);

      setErrors({
        cart: error.message || "Unable to place your order.",
      });

    } finally {
      setIsPlacingOrder(false);
    }
  };

  // Empty cart.
  if (cartItems.length === 0) {
    return (
      <section className="checkout-page">
        <div className="checkout-container">
          <div className="checkout-empty-card">
            <ShoppingBag size={32} />

            <h1>Your cart is empty</h1>

            <p>Add groceries before proceeding to checkout.</p>

            <Link to="/products" className="btn-primary-qb">
              Browse Products
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-page">
      <div className="checkout-container">

        {/* Checkout Header */}
        <div className="checkout-topbar">
          <button
            type="button"
            className="checkout-back-btn"
            onClick={() => navigate("/cart")}
          >
            <ArrowLeft size={18} />
            Back to Cart
          </button>

          <div>
            <h1 className="checkout-heading">Checkout</h1>

            <p className="checkout-subheading">
              Enter your delivery details and choose your payment option.
            </p>
          </div>
        </div>

        {errors.cart && (
          <div className="checkout-alert" role="alert">
            {errors.cart}
          </div>
        )}

        <form
          className="checkout-grid"
          onSubmit={handlePlaceOrder}
          noValidate
        >

          {/* LEFT COLUMN: DELIVERY FORM */}
          <div className="checkout-forms-column">

            {/* Delivery Address */}
            <div className="checkout-card">

              <div className="card-header-row">
                <MapPin size={20} className="card-icon-green" />

                <div>
                  <h2>Delivery Address</h2>
                  <p>Enter the address where you want your order delivered.</p>
                </div>
              </div>

              <div className="form-grid-2">

                <div className="form-field">
                  <label>Full Name *</label>
                  <input
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleFieldChange}
                    placeholder="Enter your full name"
                  />
                  {errors.fullName && (
                    <span className="field-error-text">
                      {errors.fullName}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label>Mobile Number *</label>
                  <input
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleFieldChange}
                    placeholder="10-digit mobile number"
                  />
                  {errors.phone && (
                    <span className="field-error-text">
                      {errors.phone}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label>House / Flat Number *</label>
                  <input
                    name="houseNo"
                    value={formData.houseNo}
                    onChange={handleFieldChange}
                    placeholder="House or flat number"
                  />
                  {errors.houseNo && (
                    <span className="field-error-text">
                      {errors.houseNo}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label>Street / Area *</label>
                  <input
                    name="street"
                    value={formData.street}
                    onChange={handleFieldChange}
                    placeholder="Street or area"
                  />
                  {errors.street && (
                    <span className="field-error-text">
                      {errors.street}
                    </span>
                  )}
                </div>

                <div className="form-field form-field-full">
                  <label>Landmark (Optional)</label>
                  <input
                    name="landmark"
                    value={formData.landmark}
                    onChange={handleFieldChange}
                    placeholder="Nearby landmark"
                  />
                </div>

                <div className="form-field">
                  <label>City *</label>
                  <input
                    name="city"
                    value={formData.city}
                    onChange={handleFieldChange}
                    placeholder="Enter city"
                  />
                  {errors.city && (
                    <span className="field-error-text">
                      {errors.city}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label>State *</label>
                  <input
                    name="state"
                    value={formData.state}
                    onChange={handleFieldChange}
                    placeholder="Enter state"
                  />
                  {errors.state && (
                    <span className="field-error-text">
                      {errors.state}
                    </span>
                  )}
                </div>

                <div className="form-field form-field-full">
                  <label>Pincode *</label>
                  <input
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleFieldChange}
                    placeholder="6-digit pincode"
                  />
                  {errors.pincode && (
                    <span className="field-error-text">
                      {errors.pincode}
                    </span>
                  )}
                </div>

              </div>
            </div>

            {/* Delivery Instructions */}
            <div className="checkout-card">

              <div className="card-header-row">
                <Truck size={20} className="card-icon-green" />

                <div>
                  <h2>Delivery Instructions</h2>
                  <p>Optional instructions for your delivery.</p>
                </div>
              </div>

              <div className="form-field">
                <textarea
                  name="instructions"
                  rows={3}
                  value={formData.instructions}
                  onChange={handleFieldChange}
                  placeholder="Any special delivery instructions?"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="checkout-card">

              <div className="card-header-row">
                <Banknote size={20} className="card-icon-green" />

                <div>
                  <h2>Payment Method</h2>
                  <p>Pay when your order arrives.</p>
                </div>
              </div>

              <div className="payment-options">
                <div className="payment-option-card is-selected">
                  <Banknote size={22} />

                  <div className="payment-option-copy">
                    <strong>Cash on Delivery</strong>
                    <span>Pay at your doorstep.</span>
                  </div>
                </div>
              </div>

            </div>

          </div>

          {/* RIGHT COLUMN: ORDER SUMMARY */}
          <aside
            className="checkout-summary-column"
            aria-label="Order Summary"
          >
            <div className="checkout-card summary-card">

              <div className="card-header-row">
                <Package size={20} className="card-icon-green" />

                <div>
                  <h2>Order Summary</h2>
                  <p>{items.length} product(s)</p>
                </div>
              </div>

              <div className="delivery-perk-banner">
                {deliveryFee === 0
                  ? "FREE delivery unlocked!"
                  : `Add ₹${amountNeededForFreeDelivery} more for FREE delivery.`}
              </div>

              <ul className="summary-items-list">
                {items.map((item) => (
                  <li key={item.id} className="summary-item-row">

                    <div className="summary-item-details">
                      <span className="summary-item-name">
                        {item.name}
                      </span>

                      <span className="summary-item-meta">
                        ₹{item.unitPrice} × {item.quantity}
                      </span>
                    </div>

                    <strong className="summary-item-subtotal">
                      ₹{item.itemSubtotal}
                    </strong>

                  </li>
                ))}
              </ul>

              <div className="summary-breakdown">

                <div className="summary-line">
                  <span>Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>

                <div className="summary-line">
                  <span>Delivery Fee</span>
                  <span>
                    {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                  </span>
                </div>

                <div className="summary-divider" />

                <div className="summary-line summary-total-row">
                  <span>Total</span>
                  <span>₹{finalTotal}</span>
                </div>

              </div>

              <button
                type="submit"
                className="place-order-btn"
                disabled={isPlacingOrder}
              >
                {isPlacingOrder
                  ? "Placing Order..."
                  : `Place Order · ₹${finalTotal}`}
              </button>

              <p className="summary-demo-note">
                <ShieldCheck size={15} />

                <span>
                  Your order will be saved securely. Payment is due on delivery.
                </span>
              </p>

            </div>
          </aside>

        </form>
      </div>
    </section>
  );
};

export default Checkout;