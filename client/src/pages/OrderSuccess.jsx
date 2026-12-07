import React, { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Package,
  ShoppingBag,
} from "lucide-react";

import { useOrders } from "../context/OrderContext.jsx";

import "./OrderSuccess.css";

const formatOrderDate = (isoString) => {
  if (!isoString) return "Just now";

  const parsed = new Date(isoString);

  if (Number.isNaN(parsed.getTime())) return isoString;

  return parsed.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const {
    orders,
    getOrderById,
    fetchOrderById,
  } = useOrders();

  const stateOrder = location.state?.order || null;

  const requestedId =
    location.state?.orderId ||
    stateOrder?.orderId ||
    searchParams.get("orderId") ||
    "";

  const cachedOrder = requestedId
    ? getOrderById(requestedId)
    : null;

  const [order, setOrder] = useState(
    stateOrder || cachedOrder || null
  );

  const [isLoading, setIsLoading] = useState(
    Boolean(requestedId)
  );

  const [error, setError] = useState("");

  // Fetch the latest order details from MongoDB
  useEffect(() => {
    let isActive = true;

    const loadOrder = async () => {
      if (!requestedId) {
        setOrder(stateOrder || orders[0] || null);
        setIsLoading(false);
        return;
      }

      // Display cached data immediately if available
      const existingOrder =
        stateOrder || getOrderById(requestedId);

      if (existingOrder) {
        setOrder(existingOrder);
      }

      try {
        setIsLoading(true);
        setError("");

        // Get the latest order from backend
        const backendOrder = await fetchOrderById(requestedId);

        if (isActive) {
          setOrder(backendOrder);
        }
      } catch (err) {
        console.error("Failed to fetch order:", err);

        if (isActive) {
          setError(
            err.message || "Unable to load order details."
          );

          // Retain already available order details if present
          if (!existingOrder) {
            setOrder(null);
          }
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadOrder();

    return () => {
      isActive = false;
    };
  }, [
    requestedId,
    stateOrder,
    orders,
    getOrderById,
    fetchOrderById,
  ]);

  // Loading screen
  if (isLoading && !order) {
    return (
      <section className="order-success-page">
        <div className="order-success-container">
          <div className="order-fallback-card">
            <h1>Loading your order...</h1>
            <p>Please wait while we retrieve your order details.</p>
          </div>
        </div>
      </section>
    );
  }

  // No order found
  if (!order) {
    return (
      <section className="order-success-page">
        <div className="order-success-container">
          <div className="order-fallback-card">
            <div className="order-fallback-icon">
              <ShoppingBag size={36} />
            </div>

            <h1>No order found</h1>

            <p>
              {error ||
                "We couldn't find an order to display. You can browse groceries or check your order history."}
            </p>

            <div className="order-success-actions">
              <button
                type="button"
                className="qb-btn-primary"
                onClick={() => navigate("/products")}
              >
                <span>Continue Shopping</span>
                <ArrowRight size={16} />
              </button>

              <Link to="/orders" className="qb-btn-secondary">
                View My Orders
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const addr = order.deliveryAddress || {};

  const items = Array.isArray(order.items)
    ? order.items
    : [];

  return (
    <section
      className="order-success-page"
      aria-labelledby="order-success-heading"
    >
      <div className="order-success-container">

        {/* Order Success Header */}
        <div className="order-hero-card">
          <div
            className="order-success-icon-wrap"
            aria-hidden="true"
          >
            <CheckCircle2 size={38} strokeWidth={2.2} />
          </div>

          <span className="order-status-pill">
            {order.status || "PLACED"}
          </span>

          <h1 id="order-success-heading">
            Order Placed Successfully!
          </h1>

          <p className="order-hero-subtitle">
            Thank you for ordering with QuickBasket.
            Your order has been saved successfully.
            You can find your order details below.
          </p>

          <div className="order-meta-strip">
            <div className="order-meta-chip">
              <span className="meta-caption">Order ID</span>
              <strong>{order.orderId}</strong>
            </div>

            <div className="order-meta-chip">
              <span className="meta-caption">Order Date</span>
              <strong>
                {formatOrderDate(order.createdAt)}
              </strong>
            </div>

            <div className="order-meta-chip">
              <span className="meta-caption">
                Estimated Delivery
              </span>

              <strong className="delivery-highlight">
                <Clock size={15} />
                <span>
                  {order.estimatedDelivery || "25–35 mins"}
                </span>
              </strong>
            </div>
          </div>

          <div className="order-success-actions">
            <button
              type="button"
              className="qb-btn-primary"
              onClick={() => navigate("/products")}
            >
              <span>Continue Shopping</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              className="qb-btn-secondary"
              onClick={() => navigate("/orders")}
            >
              View My Orders
            </button>
          </div>
        </div>

        {/* Order Details */}
        <div className="order-details-grid">

          {/* Ordered Products */}
          <div className="order-panel">
            <div className="order-panel-header">
              <Package size={20} className="icon-green" />
              <h2>
                Ordered Products ({items.length})
              </h2>
            </div>

            <ul className="order-items-list">
              {items.map((item, idx) => {
                const unitPrice =
                  Number(
                    item.unitPrice ??
                    item.sellingPrice ??
                    item.price ??
                    0
                  ) || 0;

                const qty =
                  Number(
                    item.cartQuantity ??
                    item.quantity ??
                    1
                  ) || 1;

                const rowSubtotal =
                  Number(item.itemSubtotal) ||
                  unitPrice * qty;

                return (
                  <li
                    key={
                      item.id ??
                      `${item.name}-${idx}`
                    }
                    className="order-item-row"
                  >
                    <div className="order-item-main">
                      <span className="order-item-name">
                        {item.name}
                      </span>

                      <span className="order-item-sub">
                        {item.packSize
                          ? `${item.packSize} · `
                          : ""}
                        ₹{unitPrice} × {qty}
                      </span>
                    </div>

                    <strong className="order-item-price">
                      ₹{rowSubtotal}
                    </strong>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="order-side-stack">

            {/* Delivery Address */}
            <div className="order-panel">
              <div className="order-panel-header">
                <MapPin
                  size={20}
                  className="icon-green"
                />
                <h2>Delivery Address</h2>
              </div>

              <p className="address-name">
                {addr.fullName}
                {addr.phone
                  ? ` · +91 ${addr.phone}`
                  : ""}
              </p>

              <p className="address-line">
                {addr.addressLine || addr.houseNo || ""}
                {addr.street
                  ? `, ${addr.street}`
                  : ""}
                {addr.landmark
                  ? `, Near ${addr.landmark}`
                  : ""}
              </p>

              <p className="address-line">
                {addr.city}, {addr.state} - {addr.pincode}
              </p>

              {order.deliveryInstructions && (
                <p className="address-note">
                  Instructions: &ldquo;
                  {order.deliveryInstructions}
                  &rdquo;
                </p>
              )}
            </div>

            {/* Payment and Summary */}
            <div className="order-panel">
              <div className="order-panel-header">
                <CreditCard
                  size={20}
                  className="icon-green"
                />
                <h2>Payment &amp; Summary</h2>
              </div>

              <div className="bill-row">
                <span>Payment Method</span>
                <strong>
                  {order.paymentLabel ||
                    "Cash on Delivery"}
                </strong>
              </div>

              <div className="bill-row">
                <span>Payment Status</span>
                <strong>
                  {order.paymentStatus || "PENDING"}
                </strong>
              </div>

              <div className="bill-row">
                <span>Subtotal</span>
                <span>₹{order.subtotal ?? 0}</span>
              </div>

              <div className="bill-row">
                <span>Delivery Fee</span>

                <span
                  className={
                    Number(order.deliveryFee) === 0
                      ? "free-label"
                      : ""
                  }
                >
                  {Number(order.deliveryFee) === 0
                    ? "FREE"
                    : `₹${order.deliveryFee}`}
                </span>
              </div>

              <div className="bill-divider" />

              <div className="bill-row bill-total">
                <span>Final Amount</span>
                <span>₹{order.total ?? 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OrderSuccess;