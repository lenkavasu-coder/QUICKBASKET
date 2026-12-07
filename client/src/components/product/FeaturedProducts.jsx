import React, { useState, useEffect } from "react";
import ProductCard from "./ProductCard.jsx";
import "./FeaturedProducts.css";
import { getProducts } from "../../services/productService.js";

const featuredProductsData = [
  {
    id: "prod-1",
    name: "Fresh Milk",
    quantity: "500 ml",
    sellingPrice: 30,
    originalPrice: 34,
    discount: 12,
    image:
      "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: "prod-2",
    name: "Bananas",
    quantity: "6 pieces",
    sellingPrice: 40,
    originalPrice: 50,
    discount: 20,
    image:
      "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: "prod-3",
    name: "Tomatoes",
    quantity: "500 g",
    sellingPrice: 25,
    originalPrice: 32,
    discount: 22,
    image:
      "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: "prod-4",
    name: "Potatoes",
    quantity: "1 kg",
    sellingPrice: 35,
    originalPrice: 45,
    discount: 22,
    image:
      "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: "prod-5",
    name: "Brown Bread",
    quantity: "400 g",
    sellingPrice: 45,
    originalPrice: 50,
    discount: 10,
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: "prod-6",
    name: "Eggs",
    quantity: "6 pieces",
    sellingPrice: 60,
    originalPrice: 72,
    discount: 17,
    image:
      "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: "prod-7",
    name: "Apples",
    quantity: "1 kg",
    sellingPrice: 150,
    originalPrice: 185,
    discount: 19,
    image:
      "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: "prod-8",
    name: "Orange Juice",
    quantity: "1 litre",
    sellingPrice: 110,
    originalPrice: 130,
    discount: 15,
    image:
      "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=500&q=80",
  },
];

const FeaturedProducts = () => {
  const [products, setProducts] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");
useEffect(() => {
  const fetchFeaturedProducts = async () => {
    try {
      const data = await getProducts();
      setProducts(data.slice(0, 8));
    } catch (error) {
      setError("Unable to load featured products.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  fetchFeaturedProducts();
}, []);
  return (
    <section className="featured-products-section">
      <div className="featured-header">
        <div>
          <h2 className="featured-title">Best Sellers</h2>
          <p className="featured-subtitle">
            Popular products selected for your everyday needs.
          </p>
        </div>
      </div>

      <div className="featured-products-grid">
        {loading ? (
          <p>Loading products...</p>
        ) : error ? (
          <p>{error}</p>
        ) : products.length === 0 ? (
          <p>No products available.</p>
        ) : (
          products.map((item) => (
            <ProductCard key={item._id} product={item} />
          ))
        )}
      </div>
    </section>
  );
};

export default FeaturedProducts;