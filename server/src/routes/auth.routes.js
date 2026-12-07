const express = require("express");
console.log("QUICKBASKET AUTH ROUTES LOADED");
const router = express.Router();

const { signup, login, changePassword } = require("../controllers/auth.controller");
const protect = require("../middleware/auth.middleware");
// Signup route
router.post("/signup", signup);
router.post("/login", login);
router.put("/change-password", protect, changePassword);
// Temporary protected route for JWT testing
router.get("/test-protected", protect, (req, res) => {
  res.json({
    success: true,
    message: "You accessed a protected route!",
    user: req.user,
  });
});
module.exports = router;