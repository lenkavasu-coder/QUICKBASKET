import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import { OrderProvider } from "./context/OrderContext.jsx";
import Navbar from "./components/layout/Navbar.jsx";
import Home from "./pages/Home.jsx";
import Products from "./pages/Products.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import OrderSuccess from "./pages/OrderSuccess.jsx";
import MyOrders from "./pages/MyOrders.jsx";
import Profile from "./pages/Profile.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import AdminRoute from "./admin/components/AdminRoute.jsx";

import AdminDashboard from "./admin/pages/AdminDashboard.jsx";
import AdminProducts from "./admin/pages/AdminProducts.jsx";
import AdminOrders from "./admin/pages/AdminOrders.jsx";
import AdminUsers from "./admin/pages/AdminUsers.jsx";
import AdminInventory from "./admin/pages/AdminInventory.jsx";
import AdminLayout from "./admin/components/AdminLayout.jsx";

const ProtectedProfileRoute = ({ children }) => {
  const { user, isLoggedIn } = useAuth();
  if (!isLoggedIn && !user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};
const HomeRoute = () => {
  const { user, isLoggedIn } = useAuth();

  if (isLoggedIn && user?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return <Home />;
};
// Display the customer Navbar only on shopping pages
const ConditionalNavbar = () => {
  const { pathname } = useLocation();

  const hideNavbar =
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname.startsWith("/admin");

  return hideNavbar ? null : <Navbar />;
};
function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <OrderProvider>
          <BrowserRouter>
            <ConditionalNavbar />

            <main>
              <Routes>
                <Route path="/" element={<HomeRoute />} />
                <Route path="/products" element={<Products />} />
                <Route path="/products/:id" element={<ProductDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/order-success" element={<OrderSuccess />} />
                <Route path="/orders" element={<MyOrders />} />
                <Route path="/profile" element={<ProtectedProfileRoute><Profile /></ProtectedProfileRoute>} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/admin" element={ <AdminRoute> <AdminLayout /> </AdminRoute> }>
                <Route index element={<AdminDashboard />} />
                <Route path="products" element={<AdminProducts />}/>
                <Route path="orders" element={<AdminOrders />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="inventory" element={<AdminInventory />} />
              </Route>
              </Routes>
            </main>
          </BrowserRouter>
        </OrderProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;