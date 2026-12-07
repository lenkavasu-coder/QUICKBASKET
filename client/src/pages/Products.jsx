import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X, PackageOpen } from "lucide-react";
import ProductCard from "../components/product/ProductCard.jsx";
import { getProducts } from "../services/productService.js";
import "./Products.css";

const CATEGORIES = [
  "All",
  "Fruits",
  "Vegetables",
  "Dairy",
  "Snacks",
  "Beverages",
  "Bakery",
  "Personal Care",
  "Household",
  "FastFoods",
];

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryFromUrl = searchParams.get("category");
  const searchFromUrl = searchParams.get("search") || "";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState(searchFromUrl);

  const [selectedCategory, setSelectedCategory] = useState(() => {
    return CATEGORIES.includes(categoryFromUrl)
      ? categoryFromUrl
      : "All";
  });

  const [sortOption, setSortOption] = useState("recommended");

  // Fetch products from MongoDB
  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getProducts();

        if (isMounted) {
          setProducts(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.message || "Failed to load products from the server."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  // Synchronize selected category with URL
  useEffect(() => {
    const category = searchParams.get("category");

    if (CATEGORIES.includes(category)) {
      setSelectedCategory(category);
    } else {
      setSelectedCategory("All");
    }
  }, [searchParams]);

  // Search + Category Filter + Sort
  const filteredAndSortedProducts = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    // Filter products
    const filtered = products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      const matchesSearch =
        normalizedSearch === "" ||
        (product.name &&
          product.name.toLowerCase().includes(normalizedSearch));

      return matchesCategory && matchesSearch;
    });

    // Sort products
    const sorted = [...filtered];

    if (sortOption === "price-low-high") {
      sorted.sort(
        (a, b) =>
          Number(a.sellingPrice ?? a.price ?? 0) -
          Number(b.sellingPrice ?? b.price ?? 0)
      );
    } else if (sortOption === "price-high-low") {
      sorted.sort(
        (a, b) =>
          Number(b.sellingPrice ?? b.price ?? 0) -
          Number(a.sellingPrice ?? a.price ?? 0)
      );
    }

    return sorted;
  }, [products, searchQuery, selectedCategory, sortOption]);

  // Reset all filters
  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSortOption("recommended");
    setSearchParams({});
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "All" ||
    sortOption !== "recommended";

  return (
    <div className="products-page">
      <div className="products-container">

        {/* Page Header */}
        <header className="products-header">
          <div className="products-title-group">
            <span className="products-eyebrow">QuickBasket Store</span>

            <h1 className="products-title">
              {selectedCategory === "All"
                ? "All Products"
                : selectedCategory}
            </h1>

            <p className="products-subtitle">
              Find everything you need for your daily essentials.
            </p>
          </div>

          <div className="products-count-badge">
            Showing <strong>{filteredAndSortedProducts.length}</strong>{" "}
            {filteredAndSortedProducts.length === 1 ? "item" : "items"}
          </div>
        </header>

        {/* Search and Sort Controls */}
        <div className="products-controls">

          {/* Search */}
          <div className="products-search-box">
            <Search size={19} className="products-search-icon" />

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for milk, bananas, bread, snacks..."
              className="products-search-input"
              aria-label="Search products by name"
            />

            {searchQuery && (
              <button
                type="button"
                className="products-search-clear"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Sort */}
          <div className="products-sort-box">
            <SlidersHorizontal size={17} className="sort-icon" />

            <label htmlFor="product-sort" className="sort-label">
              Sort by:
            </label>

            <select
              id="product-sort"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="products-sort-select"
            >
              <option value="recommended">Recommended</option>
              <option value="price-low-high">Price: Low to High</option>
              <option value="price-high-low">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <nav
          className="products-categories"
          aria-label="Product categories"
        >
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;

            return (
              <button
                key={category}
                type="button"
                className={`category-pill ${isActive ? "active" : ""}`}
                onClick={() => {
                  setSelectedCategory(category);

                  if (category === "All") {
                    setSearchParams({});
                  } else {
                    setSearchParams({ category });
                  }
                }}
                aria-pressed={isActive}
              >
                {category}
              </button>
            );
          })}
        </nav>

        {/* Loading, Error, Products and Empty States */}
        {loading ? (
          <div className="products-empty-state" role="status">
            <p className="empty-description">
              Loading products...
            </p>
          </div>
        ) : error ? (
          <div className="products-empty-state" role="alert">
            <h2 className="empty-title">
              Could not load products
            </h2>

            <p className="empty-description">
              {error}
            </p>
          </div>
        ) : filteredAndSortedProducts.length > 0 ? (
          <section
            className="products-grid"
            aria-label="Filtered grocery products"
          >
            {filteredAndSortedProducts.map((product) => (
              <ProductCard
                key={product._id || product.id}
                product={product}
              />
            ))}
          </section>
        ) : (
          <div className="products-empty-state" role="status">

            <div className="empty-icon-wrapper">
              <PackageOpen size={44} strokeWidth={1.75} />
            </div>

            <h2 className="empty-title">
              No products found.
            </h2>

            <p className="empty-description">
              We couldn&apos;t find any groceries matching{" "}
              {searchQuery
                ? `"${searchQuery}"`
                : "your selected filters"}.
              Try another keyword or reset your filters.
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                className="empty-reset-btn"
                onClick={handleResetFilters}
              >
                Clear Search &amp; Filters
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default Products;