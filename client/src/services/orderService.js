const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Common function for authenticated order requests
const orderRequest = async (endpoint, token, options = {}) => {
  const response = await fetch(`${API_URL}/orders${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Order request failed.");
  }

  return data;
};

// PLACE ORDER
const placeOrder = (token, orderData) =>
  orderRequest("", token, {
    method: "POST",
    body: JSON.stringify(orderData),
  });

// GET LOGGED-IN USER'S ORDERS
const getMyOrders = (token) => orderRequest("", token);

// GET SINGLE ORDER
const getOrderById = (token, orderId) =>
  orderRequest(`/${orderId}`, token);

// CANCEL ORDER
const cancelOrder = (token, orderId) =>
  orderRequest(`/${orderId}/cancel`, token, {
    method: "PUT",
  });

export {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
};