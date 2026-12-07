const adminOnly = (req, res, next) => {
  // Check whether the user is logged in
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  // Check whether the user has admin privileges
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admin privileges required.",
    });
  }

  // Allow admin to continue
  next();
};

module.exports = adminOnly;