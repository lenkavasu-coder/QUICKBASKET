const express = require("express");

const router = express.Router();

const protect = require("../middleware/auth.middleware");

const {
  addToCart,
  getCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} = require("../controllers/cart.controller");

// All cart routes require authentication
router.use(protect);

// Add product to cart
router.post("/add", addToCart);

// Get user's cart
router.get("/", getCart);

// Update product quantity
router.put("/:productId", updateCartItem);

// Remove product from cart
router.delete("/:productId", removeFromCart);

// Clear entire cart
router.delete("/", clearCart);

module.exports = router;