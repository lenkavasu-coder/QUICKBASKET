const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Common function for authenticated cart requests
const cartRequest = async (endpoint, token, options = {}) => {
  const response = await fetch(`${API_URL}/cart${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Cart request failed.");
  }

  return data;
};

// GET CART
const getCart = (token) => cartRequest("", token);

// ADD PRODUCT TO CART
const addToCart = (token, productId, quantity = 1) =>
  cartRequest("/add", token, {
    method: "POST",
    body: JSON.stringify({ productId, quantity }),
  });

// UPDATE PRODUCT QUANTITY
const updateCartItem = (token, productId, quantity) =>
  cartRequest(`/${productId}`, token, {
    method: "PUT",
    body: JSON.stringify({ quantity }),
  });

// REMOVE PRODUCT FROM CART
const removeFromCart = (token, productId) =>
  cartRequest(`/${productId}`, token, {
    method: "DELETE",
  });

// CLEAR CART
const clearCart = (token) =>
  cartRequest("", token, {
    method: "DELETE",
  });

export {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};