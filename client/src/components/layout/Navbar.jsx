import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ClipboardList,
  LogOut,
  MapPin,
  Search,
  ShoppingCart,
  User,
  Zap,
} from "lucide-react";
import { useCart } from "../../context/CartContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import "./Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const { cartCount } = useCart();
  const { user, isLoggedIn, logout } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    navigate(
      trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : "/products"
    );
    setSearchTerm("");
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar-header">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" aria-label="QuickBasket Home">
          <span className="brand-logo-icon">
            <Zap size={20} />
          </span>
          <span className="brand-name">QuickBasket</span>
        </Link>

        <div className="navbar-location">
          <MapPin size={18} className="location-icon" />
          <div className="location-text">
            <span className="location-title">Delivering to Dehradun</span>
            <span className="location-eta">Delivery in 10 minutes</span>
          </div>
        </div>

        <form className="navbar-search" onSubmit={handleSearchSubmit}>
          <Search size={18} className="search-icon" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search groceries, fruits, milk..."
            className="navbar-search-input"
            aria-label="Search groceries"
          />
        </form>

        <div className="navbar-actions">
          {isLoggedIn && user ? (
            <>
              <button
                type="button"
                className="nav-orders-btn"
                onClick={() => navigate("/orders")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.35rem",
                  backgroundColor: "#fefce8",
                  color: "#854d0e",
                  border: "1px solid rgba(250, 204, 21, 0.55)",
                  borderRadius: "10px",
                  padding: "0.5rem 0.75rem",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                <ClipboardList size={16} />
                <span>My Orders</span>
              </button>

              <button
                type="button"
                className="nav-user-chip"
                title={user?.email || "Account Profile"}
                onClick={() => navigate("/profile")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  backgroundColor: "#f0fdf4",
                  color: "var(--primary-green, #16a34a)",
                  border: "1px solid rgba(22, 163, 74, 0.25)",
                  borderRadius: "10px",
                  padding: "0.5rem 0.8rem",
                  fontSize: "0.86rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                <User size={16} />
                <span>{user?.name || "Profile"}</span>
              </button>

              <button
                type="button"
                className="nav-login-btn"
                onClick={handleLogout}
                aria-label="Log out"
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              className="nav-login-btn"
              onClick={() => navigate("/login")}
            >
              <User size={18} />
              <span>Login</span>
            </button>
          )}

          <button
            type="button"
            className="nav-cart-btn"
            onClick={() => navigate("/cart")}
            aria-label={`View cart with ${cartCount} items`}
          >
            <ShoppingCart size={18} />
            <span>My Cart</span>
            <span className="cart-badge">{cartCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;