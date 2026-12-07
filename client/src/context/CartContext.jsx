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
  getCart as getCartRequest,
  addToCart as addToCartRequest,
  updateCartItem as updateCartItemRequest,
  removeFromCart as removeFromCartRequest,
  clearCart as clearCartRequest,
} from "../services/cartService";

const CartContext = createContext(null);

// Convert backend cart data into frontend-friendly format
const normalizeBackendCart = (cartData) => {
  if (!cartData || !Array.isArray(cartData.products)) {
    return [];
  }

  return cartData.products
    .filter((item) => item.product)
    .map((item) => {
      const product = item.product;

      return {
        id: String(product._id),
        name: product.name,
        category: product.category || "Groceries",
        quantity: product.quantity || "1 unit",
        image: product.image,
        sellingPrice: Number(product.sellingPrice) || 0,
        originalPrice: Number(product.originalPrice) || 0,
        discount: product.discount || 0,
        cartQuantity: item.quantity,
      };
    });
};

export const CartProvider = ({ children }) => {
  const { user, token } = useAuth();

  const [cartItems, setCartItems] = useState([]);
  const [isCartLoading, setIsCartLoading] = useState(false);

  // Fetch logged-in user's cart
  const fetchCart = useCallback(async () => {
    if (!token) {
      setCartItems([]);
      return;
    }

    try {
      setIsCartLoading(true);

      const response = await getCartRequest(token);

      setCartItems(normalizeBackendCart(response.data));
    } catch (error) {
      console.error("Failed to fetch cart:", error);
      setCartItems([]);
    } finally {
      setIsCartLoading(false);
    }
  }, [token]);

  // Load cart whenever login session changes
  useEffect(() => {
    let isActive = true;

    const loadCart = async () => {
      if (!token || !user) {
        setCartItems([]);
        return;
      }

      try {
        setIsCartLoading(true);

        const response = await getCartRequest(token);

        if (isActive) {
          setCartItems(normalizeBackendCart(response.data));
        }
      } catch (error) {
        console.error("Failed to load cart:", error);

        if (isActive) {
          setCartItems([]);
        }
      } finally {
        if (isActive) {
          setIsCartLoading(false);
        }
      }
    };

    loadCart();

    return () => {
      isActive = false;
    };
  }, [token, user]);

  // Add product to cart
  const addToCart = async (product, qtyToAdd = 1) => {
    if (!token) {
      console.error(
        "Please log in before adding products to your account cart."
      );
      return;
    }

    const productId = product?.id || product?._id;

    const quantity = Math.max(
      1,
      Number(qtyToAdd) || 1
    );

    if (!productId) return;

    try {
      await addToCartRequest(token, productId, quantity);

      await fetchCart();
    } catch (error) {
      console.error("Failed to add product to cart:", error);
      throw error;
    }
  };

  // Remove product from cart
  const removeFromCart = async (productId) => {
    if (!token) return;

    try {
      await removeFromCartRequest(token, productId);

      await fetchCart();
    } catch (error) {
      console.error("Failed to remove product:", error);
      throw error;
    }
  };

  // Increase product quantity
  const increaseQuantity = async (productId) => {
    if (!token) return;

    const item = cartItems.find(
      (product) =>
        String(product.id) === String(productId)
    );

    if (!item) return;

    try {
      await updateCartItemRequest(
        token,
        productId,
        item.cartQuantity + 1
      );

      await fetchCart();
    } catch (error) {
      console.error("Failed to increase quantity:", error);
      throw error;
    }
  };

  // Decrease product quantity
  const decreaseQuantity = async (productId) => {
    if (!token) return;

    const item = cartItems.find(
      (product) =>
        String(product.id) === String(productId)
    );

    if (!item) return;

    try {
      if (item.cartQuantity <= 1) {
        await removeFromCartRequest(token, productId);
      } else {
        await updateCartItemRequest(
          token,
          productId,
          item.cartQuantity - 1
        );
      }

      await fetchCart();
    } catch (error) {
      console.error("Failed to decrease quantity:", error);
      throw error;
    }
  };

  // Clear entire cart
  const clearCart = async () => {
    if (!token) {
      setCartItems([]);
      return;
    }

    try {
      await clearCartRequest(token);

      setCartItems([]);
    } catch (error) {
      console.error("Failed to clear cart:", error);
      throw error;
    }
  };

  // Calculate total number of products
  const cartCount = useMemo(
    () =>
      cartItems.reduce(
        (total, item) =>
          total + (Number(item.cartQuantity) || 0),
        0
      ),
    [cartItems]
  );

  // Calculate total cart price
  const cartTotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) =>
          sum +
          (Number(item.sellingPrice) || 0) *
            (Number(item.cartQuantity) || 0),
        0
      ),
    [cartItems]
  );

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    cartCount,
    cartTotal,
    isCartLoading,
    fetchCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

// Custom hook to access CartContext
export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used within a CartProvider"
    );
  }

  return context;
};

export default CartContext;