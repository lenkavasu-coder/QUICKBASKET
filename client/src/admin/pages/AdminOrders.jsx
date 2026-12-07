import React, { useEffect, useState } from "react";

import { Eye, RefreshCw, ShoppingBag } from "lucide-react";

import { useAuth } from "../../context/AuthContext.jsx";

import {
  getAllOrders,
  updateOrderStatus,
} from "../../services/adminService.js";

import "../styles/AdminOrders.css";

const AdminOrders = () => {
  const { token } = useAuth();

  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Fetch all orders
  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await getAllOrders(token);

      setOrders(response.data || response.orders || []);
    } catch (error) {
      setError(error.message || "Failed to fetch orders.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchOrders();
    } else {
      setError("Please log in again as an administrator.");
      setIsLoading(false);
    }
  }, [token]);

  // Update order status
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingOrderId(orderId);
      setError("");
      setSuccessMessage("");

      await updateOrderStatus(token, orderId, newStatus);

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? { ...order, orderStatus: newStatus }
            : order
        )
      );

      setSuccessMessage("Order status updated successfully!");
    } catch (error) {
      setError(error.message || "Failed to update order status.");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (isLoading) {
    return <div className="admin-orders-message">Loading orders...</div>;
  }

  return (
    <div className="admin-orders">

      {/* Page Header */}
      <div className="admin-orders-header">
        <div>
          <h1>Order Management</h1>
          <p>View and manage all customer orders.</p>
        </div>

        <button
          type="button"
          className="refresh-orders-btn"
          onClick={fetchOrders}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Messages */}
      {error && <div className="orders-error">{error}</div>}

      {successMessage && (
        <div className="orders-success">{successMessage}</div>
      )}

      {/* Order Summary */}
      <div className="orders-summary">
        <ShoppingBag size={23} />
        <div>
          <strong>{orders.length}</strong>
          <span>Total Orders</span>
        </div>
      </div>

      {/* Orders Table */}
      <div className="orders-table-container">

        {orders.length === 0 ? (
          <p className="admin-orders-message">No orders found.</p>
        ) : (
          <table className="admin-orders-table">

            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Order Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>

                  <td>
                    #{order._id.slice(-6).toUpperCase()}
                  </td>

                  <td>
                    <strong>
                      {order.deliveryAddress?.fullName || "Customer"}
                    </strong>
                    <span className="order-customer-phone">
                      {order.deliveryAddress?.phone || "N/A"}
                    </span>
                  </td>

                  <td>{formatDate(order.createdAt)}</td>

                  <td>₹{order.totalAmount?.toLocaleString("en-IN")}</td>

                  <td>
                    <span className="cod-badge">
                      {order.paymentMethod || "COD"}
                    </span>
                  </td>

                  <td>
                    <select
                      className={`order-status-select ${order.orderStatus?.toLowerCase()}`}
                      value={order.orderStatus}
                      disabled={updatingOrderId === order._id}
                      onChange={(e) =>
                        handleStatusChange(order._id, e.target.value)
                      }
                    >
                      <option value="PLACED">Placed</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="PACKED">Packed</option>
                      <option value="OUT_FOR_DELIVERY">
                        Out for Delivery
                      </option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="view-order-btn"
                      title="View order details"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <Eye size={17} />
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        )}

      </div>
      {/* Order Details Modal */}
{selectedOrder && (
  <div className="order-modal-overlay">
    <div className="order-details-modal">

      <div className="order-modal-header">
        <div>
          <h2>Order Details</h2>
          <p>
            Order #{selectedOrder._id.slice(-6).toUpperCase()}
          </p>
        </div>

        <button
          type="button"
          className="close-order-modal"
          onClick={() => setSelectedOrder(null)}
        >
          ×
        </button>
      </div>

      {/* Customer Information */}
      <section className="order-detail-section">
        <h3>Customer Information</h3>

        <p><strong>Name:</strong> {selectedOrder.user?.name || selectedOrder.deliveryAddress?.fullName || "N/A"}</p>
        <p><strong>Email:</strong> {selectedOrder.user?.email || "N/A"}</p>
        <p><strong>Phone:</strong> {selectedOrder.user?.phone || selectedOrder.deliveryAddress?.phone || "N/A"}</p>
      </section>

      {/* Delivery Address */}
      <section className="order-detail-section">
        <h3>Delivery Address</h3>

        <p>{selectedOrder.deliveryAddress?.fullName}</p>
        <p>{selectedOrder.deliveryAddress?.phone}</p>
        <p>{selectedOrder.deliveryAddress?.addressLine}</p>
        <p>
          {selectedOrder.deliveryAddress?.city},{" "}
          {selectedOrder.deliveryAddress?.state} -{" "}
          {selectedOrder.deliveryAddress?.pincode}
        </p>
      </section>

      {/* Ordered Products */}
      <section className="order-detail-section">
        <h3>Ordered Products</h3>

        {selectedOrder.items?.map((item, index) => (
          <div className="order-detail-product" key={index}>
            <img
              src={item.image}
              alt={item.name}
            />

            <div>
              <strong>{item.name}</strong>
              <p>₹{item.price} × {item.quantity}</p>
            </div>

            <strong>
              ₹{(item.price * item.quantity).toLocaleString("en-IN")}
            </strong>
          </div>
        ))}
      </section>

      {/* Payment and Order Summary */}
      <section className="order-detail-section">
        <h3>Payment & Summary</h3>

        <p>
          <strong>Payment Method:</strong>{" "}
          {selectedOrder.paymentMethod || "COD"}
        </p>

        <p>
          <strong>Order Status:</strong>{" "}
          {selectedOrder.orderStatus}
        </p>

        <hr />

        <p>
          <strong>Subtotal:</strong>{" "}
          ₹{selectedOrder.subtotal?.toLocaleString("en-IN")}
        </p>

        <p>
          <strong>Delivery Fee:</strong>{" "}
          ₹{selectedOrder.deliveryFee?.toLocaleString("en-IN")}
        </p>

        <h3 className="order-detail-total">
          Total: ₹{selectedOrder.totalAmount?.toLocaleString("en-IN")}
        </h3>
      </section>

      {selectedOrder.deliveryInstructions && (
        <section className="order-detail-section">
          <h3>Delivery Instructions</h3>
          <p>{selectedOrder.deliveryInstructions}</p>
        </section>
      )}

    </div>
  </div>
)}
    </div>
  );
};

export default AdminOrders;