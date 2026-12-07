const express = require("express");

const router = express.Router();

const protect = require("../middleware/auth.middleware");

const {
  getMyProfile,
  updateMyProfile,
} = require("../controllers/user.controller");

// All profile routes require authentication
router.use(protect);

// Get logged-in user's profile
router.get("/profile", getMyProfile);

// Update logged-in user's profile
router.put("/profile", updateMyProfile);

module.exports = router;