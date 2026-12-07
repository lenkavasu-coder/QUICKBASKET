import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

const AdminRoute = ({ children }) => {
  const { user, isLoggedIn } = useAuth();

  // Check whether user is logged in
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  // Check whether user is an admin
  if (user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  // Allow admin to access the page
  return children;
};

export default AdminRoute;