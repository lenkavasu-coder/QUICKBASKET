const express = require("express");

const router = express.Router();

const protect = require("../middleware/auth.middleware");

const {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
} = require("../controllers/order.controller");

// All order routes require authentication
router.use(protect);

// Place a new order
router.post("/", placeOrder);

// Get all orders of logged-in customer
router.get("/", getMyOrders);

// Get a particular order
router.get("/:id", getOrderById);

// Cancel an order
router.put("/:id/cancel", cancelOrder);

module.exports = router;