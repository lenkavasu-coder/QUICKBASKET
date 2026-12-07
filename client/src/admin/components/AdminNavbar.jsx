import React from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, UserCircle } from "lucide-react";

import { useAuth } from "../../context/AuthContext.jsx";

const AdminNavbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="admin-navbar">
      <div className="admin-navbar-title">
        <h2>Admin Dashboard</h2>
        <p>Manage your QuickBasket store</p>
      </div>

      <div className="admin-navbar-actions">
        <div className="admin-user-info">
          <UserCircle size={30} />

          <div>
            <strong>{user?.name || "Administrator"}</strong>
            <span>Administrator</span>
          </div>
        </div>

        <button
          type="button"
          className="admin-logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
};

export default AdminNavbar;