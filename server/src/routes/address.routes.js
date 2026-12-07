const express = require("express");

const router = express.Router();

const protect = require("../middleware/auth.middleware");

const {
  addAddress,
  getAddresses,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} = require("../controllers/address.controller");

// All address routes require authentication
router.use(protect);

// Add a new address
router.post("/", addAddress);

// Get all saved addresses
router.get("/", getAddresses);

// Update an existing address
router.put("/:addressId", updateAddress);

// Delete an address
router.delete("/:addressId", deleteAddress);

// Set default address
router.patch("/:addressId/default", setDefaultAddress);

module.exports = router;