import React from "react";
import { useNavigate } from "react-router-dom";
import "./CategorySection.css";

const categories = [
  { id: 1, name: "Fruits", image: "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=300&q=80", count: "24+ items" },
  { id: 2, name: "Vegetables", image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=300&q=80", count: "35+ items" },
  { id: 3, name: "Dairy", image: "https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=300&q=80", count: "18+ items" },
  { id: 4, name: "Snacks", image: "https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=300&q=80", count: "40+ items" },
  { id: 5, name: "Beverages", image: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=300&q=80", count: "30+ items" },
  { id: 6, name: "Bakery", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=300&q=80", count: "15+ items" },
  { id: 7, name: "Personal Care", image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=300&q=80", count: "25+ items" },
  { id: 8, name: "Household", image: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=300&q=80", count: "20+ items" },
  {id: 9, name:"FastFoods", image:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvEFrkESYx12GKHB_BOglsJ2uuq4KSwgH89ofexkCobaCQuwNCcDIJTQ8&s=10", count:"10+ items"}
];

const CategorySection = () => {
  const navigate = useNavigate();
  return (
    <section className="category-section">
      <div className="category-header">
        <h2 className="section-title">Shop by Category</h2>
        <a href="#all" className="view-all-link">see all</a>
      </div>

      <div className="category-grid">
        {categories.map((cat) => (
                      <div
              key={cat.id}
              className="category-card"
              tabIndex={0}
              role="button"
              onClick={() =>
                navigate(`/products?category=${encodeURIComponent(cat.name)}`)
              }
            >
            <div className="category-img-container">
              <img src={cat.image} alt={cat.name} className="category-img" />
            </div>
            <div className="category-info">
              <h3 className="category-name">{cat.name}</h3>
              <span className="category-count">{cat.count}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default CategorySection;