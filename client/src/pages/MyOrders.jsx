import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  MapPin,
  Package,
  ShoppingBag,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";
import { useOrders } from "../context/OrderContext.jsx";

import "./MyOrders.css";

const formatDate = (isoString) => {
  if (!isoString) return "Recent";

  const parsed = new Date(isoString);

  if (Number.isNaN(parsed.getTime())) return isoString;

  return parsed.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

// Calculate total product units in an order
const getProductCount = (order) => {
  const items = Array.isArray(order?.items)
    ? order.items
    : [];

  return items.reduce(
    (sum, item) =>
      sum +
      (Number(item.cartQuantity ?? item.quantity ?? 1) || 1),
    0
  );
};

const MyOrders = () => {
  const navigate = useNavigate();

  const { user, isLoggedIn } = useAuth();

  const {
    orders,
    isOrdersLoading,
    ordersError,
    cancelOrder,
  } = useOrders();

  const [expandedOrderId, setExpandedOrderId] = useState(null);

  const [cancellingOrderId, setCancellingOrderId] = useState(null);

  const [cancelError, setCancelError] = useState("");

  const [cancelSuccess, setCancelSuccess] = useState("");

  // Get orders belonging to the logged-in customer
  const userOrders = useMemo(() => {
    if (!isLoggedIn || !user?.id || !Array.isArray(orders)) {
      return [];
    }

    const currentUserId = String(user.id);

    return orders.filter(
      (order) =>
        Boolean(order?.userId) &&
        String(order.userId) === currentUserId
    );
  }, [isLoggedIn, user, orders]);

  // Expand or collapse order details
  const toggleDetails = (orderId) => {
    setExpandedOrderId((prev) =>
      prev === orderId ? null : orderId
    );
  };

  // Cancel an order through backend
  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    try {
      setCancellingOrderId(orderId);
      setCancelError("");
      setCancelSuccess("");

      await cancelOrder(orderId);

      setCancelSuccess(
        "Your order has been cancelled successfully. Product stock has been restored."
      );
    } catch (error) {
      console.error("Order cancellation failed:", error);

      setCancelError(
        error.message || "Unable to cancel this order."
      );
    } finally {
      setCancellingOrderId(null);
    }
  };

  // Login required
  if (!isLoggedIn || !user) {
    return (
      <section className="my-orders-page">
        <div className="my-orders-container">
          <div className="my-orders-empty-card">
            <div className="my-orders-empty-icon">
              <ShoppingBag size={38} />
            </div>

            <h1>Please log in to view your orders</h1>

            <p>
              Sign in to your QuickBasket account to view your
              personal order history.
            </p>

            <button
              type="button"
              className="orders-btn-primary"
              onClick={() => navigate("/login")}
            >
              <span>Go to Login</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Loading state
  if (isOrdersLoading && userOrders.length === 0) {
    return (
      <section className="my-orders-page">
        <div className="my-orders-container">
          <div className="my-orders-empty-card">
            <h1>Loading your orders...</h1>
            <p>Please wait while we retrieve your order history.</p>
          </div>
        </div>
      </section>
    );
  }

  // Error state
  if (ordersError && userOrders.length === 0) {
    return (
      <section className="my-orders-page">
        <div className="my-orders-container">
          <div className="my-orders-empty-card">
            <h1>Unable to load orders</h1>
            <p>{ordersError}</p>

            <button
              type="button"
              className="orders-btn-primary"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  // No orders found
  if (userOrders.length === 0) {
    return (
      <section className="my-orders-page">
        <div className="my-orders-container">
          <div className="my-orders-empty-card">
            <div className="my-orders-empty-icon">
              <ShoppingBag size={38} />
            </div>

            <h1>No orders yet</h1>

            <p>
              You haven&apos;t placed any orders on this account
              yet. Start shopping fresh groceries to see your
              orders here.
            </p>

            <button
              type="button"
              className="orders-btn-primary"
              onClick={() => navigate("/products")}
            >
              <span>Continue Shopping</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className="my-orders-page"
      aria-labelledby="my-orders-heading"
    >
      <div className="my-orders-container">

        {/* Page Header */}
        <div className="my-orders-header">
          <div>
            <span className="orders-eyebrow">
              <ClipboardList size={15} />
              <span>Order History</span>
            </span>

            <h1 id="my-orders-heading">My Orders</h1>

            <p>
              Showing {userOrders.length}{" "}
              {userOrders.length === 1 ? "order" : "orders"} for{" "}
              {user.name}
            </p>
          </div>

          <Link
            to="/products"
            className="orders-btn-secondary"
          >
            Continue Shopping
          </Link>
        </div>

        {/* Cancellation Messages */}
        {cancelSuccess && (
          <div className="checkout-alert" role="status">
            {cancelSuccess}
          </div>
        )}

        {cancelError && (
          <div className="checkout-alert" role="alert">
            {cancelError}
          </div>
        )}

        {/* Orders List */}
        <div className="orders-list">
          {userOrders.map((order) => {
            const isExpanded =
              expandedOrderId === order.orderId;

            const totalUnits = getProductCount(order);

            const items = Array.isArray(order.items)
              ? order.items
              : [];

            const addr = order.deliveryAddress || {};

            const isCancelling =
              cancellingOrderId === order.orderId;

            const canCancel =
              order.status === "PLACED";

            return (
              <article
                key={order.orderId}
                className="order-history-card"
              >

                {/* Order Header */}
                <div className="order-card-top">
                  <div className="order-id-block">
                    <span className="order-id-label">
                      Order ID
                    </span>

                    <strong className="order-id-value">
                      {order.orderId}
                    </strong>

                    <span className="order-date-text">
                      {formatDate(order.createdAt)}
                    </span>
                  </div>

                  <span className="order-badge-confirmed">
                    {order.status || "PLACED"}
                  </span>
                </div>

                {/* Order Summary */}
                <div className="order-card-stats">
                  <div className="order-stat">
                    <span>Products</span>

                    <strong>
                      {totalUnits}{" "}
                      {totalUnits === 1 ? "item" : "items"}
                    </strong>
                  </div>

                  <div className="order-stat">
                    <span>Payment</span>

                    <strong>
                      {order.paymentLabel || order.paymentMethod}
                    </strong>
                  </div>

                  <div className="order-stat">
                    <span>Total Amount</span>

                    <strong className="order-stat-total">
                      ₹{order.total}
                    </strong>
                  </div>
                </div>

                {/* Order Actions */}
                <div className="order-card-footer">
                  <button
                    type="button"
                    className="order-details-toggle-btn"
                    onClick={() =>
                      toggleDetails(order.orderId)
                    }
                    aria-expanded={isExpanded}
                  >
                    <span>
                      {isExpanded
                        ? "Hide Details"
                        : "View Details"}
                    </span>

                    {isExpanded ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </button>

                  {/* Cancel Button - Only for PLACED orders */}
                  {canCancel && (
                    <button
                      type="button"
                      className="order-details-toggle-btn"
                      disabled={isCancelling}
                      onClick={() =>
                        handleCancelOrder(order.orderId)
                      }
                    >
                      {isCancelling
                        ? "Cancelling..."
                        : "Cancel Order"}
                    </button>
                  )}
                </div>

                {/* Expanded Order Details */}
                {isExpanded && (
                  <div className="order-expanded-panel">
                    <div className="expanded-grid">

                      {/* Ordered Products */}
                      <div className="expanded-box">
                        <h3>
                          <Package size={16} />
                          <span>Ordered Products</span>
                        </h3>

                        <ul className="expanded-items-list">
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
                              >
                                <span>
                                  {item.name} × {qty}
                                </span>

                                <strong>
                                  ₹{rowSubtotal}
                                </strong>
                              </li>
                            );
                          })}
                        </ul>

                        {/* Price Breakdown */}
                        <div className="expanded-totals">
                          <div>
                            <span>Subtotal</span>
                            <span>₹{order.subtotal}</span>
                          </div>

                          <div>
                            <span>Delivery Fee</span>

                            <span>
                              {Number(order.deliveryFee) === 0
                                ? "FREE"
                                : `₹${order.deliveryFee}`}
                            </span>
                          </div>

                          <div className="expanded-grand-total">
                            <span>Total</span>

                            <strong>
                              ₹{order.total}
                            </strong>
                          </div>
                        </div>
                      </div>

                      {/* Delivery and Payment */}
                      <div className="expanded-box">
                        <h3>
                          <MapPin size={16} />
                          <span>Delivery &amp; Payment</span>
                        </h3>

                        <p className="expanded-addr-bold">
                          {addr.fullName}{" "}
                          {addr.phone
                            ? `(+91 ${addr.phone})`
                            : ""}
                        </p>

                        <p className="expanded-addr-text">
                          {addr.addressLine || addr.houseNo || ""}
                          {addr.street
                            ? `, ${addr.street}`
                            : ""}
                          {addr.landmark
                            ? `, ${addr.landmark}`
                            : ""}
                        </p>

                        <p className="expanded-addr-text">
                          {addr.city}, {addr.state} -{" "}
                          {addr.pincode}
                        </p>

                        <p className="expanded-addr-text">
                          Status:{" "}
                          <strong>
                            {order.status || "PLACED"}
                          </strong>
                          {" · "}
                          Payment:{" "}
                          <strong>
                            {order.paymentLabel ||
                              order.paymentMethod}
                          </strong>
                        </p>

                        {order.deliveryInstructions && (
                          <p className="expanded-addr-note">
                            Note: &ldquo;
                            {order.deliveryInstructions}
                            &rdquo;
                          </p>
                        )}

                        <p className="expanded-addr-text">
                          Payment Status:{" "}
                          <strong>
                            {order.paymentStatus || "PENDING"}
                          </strong>
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default MyOrders;