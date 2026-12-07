const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Common function for admin API requests
const adminRequest = async (endpoint, token, options = {}) => {
  const response = await fetch(`${API_URL}/admin${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Admin request failed.");
  }

  return data;
};

// Get dashboard statistics
const getDashboardStats = (token) =>
  adminRequest("/dashboard", token);

// Get all customer orders
const getAllOrders = (token) =>
  adminRequest("/orders", token);
// Get all registered customers
const getAllUsers = (token) =>
  adminRequest("/users", token);

// Get all products for admin, including unavailable products
const getAllAdminProducts = (token) =>
  adminRequest("/products", token);

// Activate or deactivate a customer account
const updateUserStatus = (token, userId, isActive) =>
  adminRequest(`/users/${userId}/status`, token, {
    method: "PUT",
    body: JSON.stringify({ isActive }),
  });

// Update order status
const updateOrderStatus = (token, orderId, orderStatus) =>
  adminRequest(`/orders/${orderId}/status`, token, {
    method: "PUT",
    body: JSON.stringify({ orderStatus }),
  });

export {
  getDashboardStats,
  getAllOrders,
  getAllUsers,
   getAllAdminProducts,
  updateOrderStatus,
  updateUserStatus,
};