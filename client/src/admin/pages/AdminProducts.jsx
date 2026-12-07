import React, { useEffect, useState } from "react";

import {
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext.jsx";

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../../services/productService.js";
import { getAllAdminProducts } from "../../services/adminService.js";

import "../styles/AdminProducts.css";

const initialFormData = {
  name: "",
  description: "",
  category: "",
  image: "",
  quantity: "",
  sellingPrice: "",
  originalPrice: "",
  discount: 0,
  stock: 0,
};

const AdminProducts = () => {
  const { token } = useAuth();

  // Product states
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);

  // Inventory filter state
  const [stockFilter, setStockFilter] = useState("all");

  // Inventory Statistics
  const totalProducts = products.length;

  const availableProducts = products.filter(
    (product) => Number(product.stock) > 10
  ).length;

  const lowStockProducts = products.filter(
    (product) =>
      Number(product.stock) > 0 &&
      Number(product.stock) <= 10
  ).length;

  const outOfStockProducts = products.filter(
    (product) => Number(product.stock) === 0
  ).length;

  // Filter products according to stock status
  const filteredProducts = products.filter((product) => {
    const stock = Number(product.stock);

    if (stockFilter === "low") {
      return stock > 0 && stock <= 10;
    }

    if (stockFilter === "out") {
      return stock === 0;
    }

    return true;
  });

  // Fetch products
  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await getAllAdminProducts(token);
      setProducts(response.data);

    } catch (error) {
      setError(error.message || "Failed to load products.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
      if (token) {
        fetchProducts();
      }
    }, [token]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => {
      const updatedData = {
        ...previousData,
        [name]: value,
      };

      // Automatically calculate discount
      if (name === "sellingPrice" || name === "originalPrice") {
        const sellingPrice = Number(updatedData.sellingPrice);
        const originalPrice = Number(updatedData.originalPrice);

        if (
          updatedData.sellingPrice !== "" &&
          updatedData.originalPrice !== "" &&
          originalPrice > 0
        ) {
          const discount =
            ((originalPrice - sellingPrice) / originalPrice) * 100;

          updatedData.discount = Math.max(
            0,
            Math.min(100, Number(discount.toFixed(2)))
          );
        } else {
          updatedData.discount = 0;
        }
      }

      return updatedData;
    });
  };

  // Edit product
  const handleEdit = (product) => {
    setFormData({
      name: product.name || "",
      description: product.description || "",
      category: product.category || "",
      image: product.image || "",
      quantity: product.quantity || "",
      sellingPrice: product.sellingPrice ?? "",
      originalPrice: product.originalPrice ?? "",
      discount: product.discount ?? 0,
      stock: product.stock ?? 0,
    });

    setEditingProductId(product._id);
    setIsEditing(true);
    setShowForm(true);

    setError("");
    setSuccessMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Add or update product
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccessMessage("");

    if (!token) {
      setError("Please log in again as an administrator.");
      return;
    }

    if (
      Number(formData.sellingPrice) < 0 ||
      Number(formData.originalPrice) < 0 ||
      Number(formData.stock) < 0 ||
      Number(formData.discount) < 0 ||
      Number(formData.discount) > 100
    ) {
      setError("Please enter valid prices, stock and discount values.");
      return;
    }

    try {
      setIsSubmitting(true);

      const productData = {
        ...formData,
        sellingPrice: Number(formData.sellingPrice),
        originalPrice: Number(formData.originalPrice),
        discount: Number(formData.discount),
        stock: Number(formData.stock),
      };

      if (isEditing) {
        await updateProduct(token, editingProductId, productData);

        setSuccessMessage("Product updated successfully!");
      } else {
        await createProduct(token, productData);

        setSuccessMessage("Product added successfully!");
      }

      setFormData(initialFormData);
      setShowForm(false);
      setIsEditing(false);
      setEditingProductId(null);

      await fetchProducts();
    } catch (error) {
      setError(error.message || "Failed to save product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete product
  const handleDelete = async (productId, productName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${productName}"?`
    );

    if (!confirmed) return;

    try {
      await deleteProduct(token, productId);

      setProducts((previousProducts) =>
        previousProducts.filter(
          (product) => product._id !== productId
        )
      );

      setSuccessMessage("Product deleted successfully!");
      setError("");
    } catch (error) {
      setError(error.message || "Failed to delete product.");
    }
  };
  // Toggle product availability
const handleAvailabilityChange = async (product) => {
  try {
    const newStatus = !product.isActive;

    await updateProduct(token, product._id, {
      isActive: newStatus,
    });

    // Update the product immediately in the frontend
    setProducts((previousProducts) =>
      previousProducts.map((item) =>
        item._id === product._id
          ? { ...item, isActive: newStatus }
          : item
      )
    );
  } catch (error) {
    setError(error.message || "Failed to update product availability.");
  }
};

  return (
    <div className="admin-products">

      {/* Page Header */}
      <div className="admin-products-header">
        <div>
          <h1>Product Management</h1>
          <p>Manage all products available in QuickBasket.</p>
        </div>

        <button
          className="add-product-btn"
          type="button"
          onClick={() => {
            setShowForm(!showForm);
            setError("");
            setSuccessMessage("");
          }}
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="product-success-message">
          {successMessage}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="products-error">
          {error}
        </div>
      )}

      {/* Add Product Form */}
      {showForm && (
        <div className="add-product-form-container">

          <div className="add-product-form-header">
            <h2>{isEditing ? "Edit Product" : "Add New Product"}</h2>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="close-form-btn"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="product-form-grid">

              {/* Product Name */}
              <div className="form-group">
                <label>Product Name *</label>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter product name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Category */}
              <div className="form-group">
                <label>Category *</label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Category</option>
                  <option value="Fruits">Fruits</option>
                  <option value="Vegetables">Vegetables</option>
                  <option value="Dairy">Dairy</option>
                  <option value="Snacks">Snacks</option>
                  <option value="Beverages">Beverages</option>
                  <option value="Bakery">Bakery</option>
                  <option value="Personal Care">Personal Care</option>
                  <option value="Household">Household</option>
                  <option value="FastFoods">FastFoods</option>
                </select>
              </div>

              {/* Image URL */}
              <div className="form-group full-width">
                <label>Product Image URL *</label>

                <input
                  type="url"
                  name="image"
                  placeholder="https://example.com/image.jpg"
                  value={formData.image}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Quantity */}
              <div className="form-group">
                <label>Quantity *</label>

                <input
                  type="text"
                  name="quantity"
                  placeholder="Example: 1 kg, 500 ml"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Selling Price */}
              <div className="form-group">
                <label>Selling Price (₹) *</label>

                <input
                  type="number"
                  name="sellingPrice"
                  placeholder="Enter selling price"
                  value={formData.sellingPrice}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              {/* Original Price */}
              <div className="form-group">
                <label>Original Price (₹) *</label>

                <input
                  type="number"
                  name="originalPrice"
                  placeholder="Enter original price"
                  value={formData.originalPrice}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              {/* Discount */}
              <div className="form-group">
                <label>Discount (%)</label>

                <input
                  type="number"
                  name="discount"
                  value={formData.discount}
                  readOnly
                  title="Discount is calculated automatically"
                />
              </div>

              {/* Stock */}
              <div className="form-group">
                <label>Available Stock</label>

                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  min="0"
                />
              </div>

              {/* Description */}
              <div className="form-group full-width">
                <label>Description</label>

                <textarea
                  name="description"
                  placeholder="Enter product description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                />
              </div>

            </div>

            <div className="product-form-actions">

              <button
                type="button"
                className="cancel-form-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="submit-product-btn"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? isEditing
                    ? "Updating Product..."
                    : "Adding Product..."
                  : isEditing
                    ? "Update Product"
                    : "Save Product"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* Inventory Summary Cards */}
      <div className="inventory-summary">

        <div className="inventory-card">
          <h3>Total Products</h3>
          <p>{totalProducts}</p>
        </div>

        <div className="inventory-card">
          <h3>Available Products</h3>
          <p>{availableProducts}</p>
        </div>

        <div className="inventory-card">
          <h3>Low Stock</h3>
          <p>{lowStockProducts}</p>
        </div>

        <div className="inventory-card">
          <h3>Out of Stock</h3>
          <p>{outOfStockProducts}</p>
        </div>

      </div>

      {/* Inventory Filter Buttons */}
      <div className="inventory-filters">

        <button
          type="button"
          className={stockFilter === "all" ? "active" : ""}
          onClick={() => setStockFilter("all")}
        >
          All Products
        </button>

        <button
          type="button"
          className={stockFilter === "low" ? "active" : ""}
          onClick={() => setStockFilter("low")}
        >
          Low Stock
        </button>

        <button
          type="button"
          className={stockFilter === "out" ? "active" : ""}
          onClick={() => setStockFilter("out")}
        >
          Out of Stock
        </button>

      </div>

      {/* Product Table */}
      <div className="products-table-container">

        {isLoading ? (
          <p className="products-message">
            Loading products...
          </p>
        ) : error && products.length === 0 ? (
          <p className="products-message">
            Unable to load products.
          </p>
        ) : filteredProducts.length === 0 ? (
          <p className="products-message">
            No products found for this stock filter.
          </p>
        ) : (

          <table className="admin-products-table">

            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {filteredProducts.map((product) => (

                <tr key={product._id}>

                  <td>
                    <div className="admin-product-info">

                      <img
                        src={product.image}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://images.unsplash.com/photo-1542838132-92c53300491e?w=100";
                        }}
                      />

                      <div>
                        <strong>{product.name}</strong>
                        <span>{product.quantity}</span>
                      </div>

                    </div>
                  </td>

                  <td>{product.category}</td>

                  <td>₹{product.sellingPrice}</td>

                  {/* Stock Status */}
                  <td>

                    <span
                      className={
                        Number(product.stock) === 0
                          ? "stock-out"
                          : Number(product.stock) <= 10
                            ? "stock-low"
                            : "stock-available"
                      }
                    >

                    {Number(product.stock) === 0
                      ? "Out of Stock"
                      : Number(product.stock) <= 10
                        ? `Low Stock - Only ${product.stock} left`
                        : `${product.stock} - Available`}

                    </span>

                  </td>
                  {/* Product Availability */}
                  <td>
                    <button
                      type="button"
                      className={
                        product.isActive
                          ? "product-active-btn"
                          : "product-inactive-btn"
                      }
                      onClick={() => handleAvailabilityChange(product)}
                    >
                      {product.isActive ? "Available" : "Unavailable"}
                    </button>
                  </td>

                  {/* Product Actions */}
                  <td>

                    <div className="product-action-buttons">

                      <button
                        type="button"
                        className="edit-product-btn"
                        title="Edit product"
                        onClick={() => handleEdit(product)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        className="delete-product-btn"
                        title="Delete product"
                        onClick={() =>
                          handleDelete(product._id, product.name)
                        }
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        )}

      </div>

    </div>
  );
};

export default AdminProducts;