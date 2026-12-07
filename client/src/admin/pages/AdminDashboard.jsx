import React, { useEffect, useState } from "react";

import {
  Package,
  ShoppingBag,
  Users,
  Truck,
  IndianRupee,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext.jsx";
import { getDashboardStats } from "../../services/adminService.js";

import "../styles/AdminDashboard.css";

const AdminDashboard = () => {
  const { token } = useAuth();

  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await getDashboardStats(token);

        setStats(response.data);
      } catch (error) {
        setError(error.message || "Failed to load dashboard statistics.");
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      fetchStats();
    } else {
      setError("Please log in again to access dashboard statistics.");
      setIsLoading(false);
    }
  }, [token]);

  // Dashboard cards
  const dashboardCards = [
    {
      title: "Total Products",
      value: stats?.totalProducts ?? 0,
      icon: Package,
      className: "products-card",
    },
    {
      title: "Total Orders",
      value: stats?.totalOrders ?? 0,
      icon: ShoppingBag,
      className: "orders-card",
    },
    {
      title: "Total Customers",
      value: stats?.totalUsers ?? 0,
      icon: Users,
      className: "customers-card",
    },
    {
      title: "Delivered Orders",
      value: stats?.deliveredOrders ?? 0,
      icon: Truck,
      className: "delivered-card",
    },
    {
      title: "Total Revenue",
      value: `₹${(stats?.totalRevenue ?? 0).toLocaleString("en-IN")}`,
      icon: IndianRupee,
      className: "revenue-card",
    },
  ];

  if (isLoading) {
    return (
      <div className="dashboard-message">
        Loading dashboard statistics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        {error}
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="dashboard-heading">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Here's what's happening with your QuickBasket store.</p>
        </div>
      </div>

      <div className="dashboard-stats-grid">
        {dashboardCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              className={`dashboard-stat-card ${card.className}`}
              key={card.title}
            >
              <div className="stat-card-info">
                <p>{card.title}</p>
                <h2>{card.value}</h2>
              </div>

              <div className="stat-card-icon">
                <Icon size={25} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminDashboard;