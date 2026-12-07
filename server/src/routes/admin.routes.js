const express = require("express");

const router = express.Router();

const protect = require("../middleware/auth.middleware");
const adminOnly = require("../middleware/admin.middleware");

const {
  getDashboardStats,
  getAllUsers,
  getAllAdminProducts,
  getAllOrders,
  updateOrderStatus,
  updateUserStatus,
} = require("../controllers/admin.controller");

// All admin routes require authentication and admin privileges
router.use(protect, adminOnly);

// Dashboard statistics
router.get("/dashboard", getDashboardStats);

// Get all customers
router.get("/users", getAllUsers);

// Get all orders
router.get("/orders", getAllOrders);
// Update order status
router.put("/orders/:id/status", updateOrderStatus);

router.get("/products", getAllAdminProducts);
// Activate or deactivate a customer
router.put("/users/:id/status", updateUserStatus);

module.exports = router;