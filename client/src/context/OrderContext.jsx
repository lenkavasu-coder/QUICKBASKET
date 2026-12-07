import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "./AuthContext.jsx";

import {
  placeOrder as placeOrderRequest,
  getMyOrders,
  getOrderById as getOrderByIdRequest,
  cancelOrder as cancelOrderRequest,
} from "../services/orderService";

const OrderContext = createContext(null);

// Convert backend order data into a format convenient for our frontend
const normalizeOrder = (order) => {
  if (!order) return null;

  const items = Array.isArray(order.items)
    ? order.items.map((item) => ({
        ...item,
        id: String(item._id || item.product),
        unitPrice: Number(item.price) || 0,
        cartQuantity: Number(item.quantity) || 1,
        itemSubtotal:
          (Number(item.price) || 0) * (Number(item.quantity) || 1),
      }))
    : [];

  const subtotal = items.reduce(
    (sum, item) => sum + item.itemSubtotal,
    0
  );

  return {
    ...order,

    orderId: String(order._id),
    userId: String(order.user),

    status: order.orderStatus,
    total: Number(order.totalAmount) || 0,

    subtotal,
    deliveryFee: Math.max(0, (Number(order.totalAmount) || 0) - subtotal),

    paymentLabel:
      order.paymentMethod === "COD"
        ? "Cash on Delivery"
        : order.paymentMethod,

    items,

    deliveryAddress: {
      ...order.deliveryAddress,
      houseNo: order.deliveryAddress?.addressLine || "",
      street: "",
      landmark: "",
    },
  };
};

export const OrderProvider = ({ children }) => {
  const { user, token } = useAuth();

  const [orders, setOrders] = useState([]);
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");

  // 1. Fetch logged-in customer's orders
  const fetchOrders = useCallback(async () => {
    if (!token) {
      setOrders([]);
      return [];
    }

    try {
      setIsOrdersLoading(true);
      setOrdersError("");

      const response = await getMyOrders(token);

      const formattedOrders = Array.isArray(response.data)
        ? response.data.map(normalizeOrder)
        : [];

      setOrders(formattedOrders);

      return formattedOrders;
    } catch (error) {
      setOrdersError(error.message || "Failed to fetch orders.");
      console.error("Failed to fetch orders:", error);
      throw error;
    } finally {
      setIsOrdersLoading(false);
    }
  }, [token]);

  // Fetch orders whenever the logged-in session changes
  useEffect(() => {
    if (token && user) {
      fetchOrders().catch(() => {});
    } else {
      setOrders([]);
    }
  }, [token, user, fetchOrders]);

  // 2. Place a new order
  const placeOrder = useCallback(
    async (orderData = {}) => {
      if (!token) {
        throw new Error("Please log in before placing an order.");
      }

      const response = await placeOrderRequest(token, orderData);

      const createdOrder = normalizeOrder(response.data);

      // Add newly created order to the beginning of the list
      setOrders((previousOrders) => [
        createdOrder,
        ...previousOrders.filter(
          (order) => order.orderId !== createdOrder.orderId
        ),
      ]);

      return createdOrder;
    },
    [token]
  );

  // 3. Get orders belonging to the current user
  const getOrdersForUser = useCallback(
    (userId) => {
      if (!userId || !user) return [];

      if (String(userId) !== String(user.id)) return [];

      return orders;
    },
    [orders, user]
  );

  // 4. Get an order by its ID
  const getOrderById = useCallback(
    (orderId) => {
      if (!orderId) return null;

      return (
        orders.find(
          (order) => String(order.orderId) === String(orderId)
        ) || null
      );
    },
    [orders]
  );

  // 5. Cancel an order
  const cancelOrder = useCallback(
    async (orderId) => {
      if (!token) {
        throw new Error("Please log in to cancel an order.");
      }

      const existingOrder = orders.find(
        (order) => String(order.orderId) === String(orderId)
      );

      if (!existingOrder) {
        throw new Error("Order not found.");
      }

      if (existingOrder.status !== "PLACED") {
        throw new Error("Only placed orders can be cancelled.");
      }

      await cancelOrderRequest(token, orderId);

      // Refresh order history to get the latest backend status
      await fetchOrders();

      return true;
    },
    [token, orders, fetchOrders]
  );

  const value = useMemo(
    () => ({
      orders,
      isOrdersLoading,
      ordersError,
      placeOrder,
      fetchOrders,
      getOrdersForUser,
      getOrderById,
      cancelOrder,
    }),
    [
      orders,
      isOrdersLoading,
      ordersError,
      placeOrder,
      fetchOrders,
      getOrdersForUser,
      getOrderById,
      cancelOrder,
    ]
  );

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  const context = useContext(OrderContext);

  if (!context) {
    throw new Error("useOrders must be used within an OrderProvider");
  }

  return context;
};

export default OrderContext;