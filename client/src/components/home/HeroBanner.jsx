import React from "react";
import { ArrowRight, Clock, ShieldCheck, Zap } from "lucide-react";
import "./HeroBanner.css";

const HeroBanner = () => {
  return (
    <section className="hero-banner-section">
      <div className="hero-banner-container">
        
        {/* Left Content Area */}
        <div className="hero-content">
          <div className="hero-badge">
            <Zap size={16} className="badge-icon" />
            <span>Superfast Delivery in 10 Minutes</span>
          </div>

          <h1 className="hero-title">
            Groceries delivered to your <span className="highlight">doorstep!</span>
          </h1>

          <p className="hero-subtitle">
            Fresh groceries, daily essentials and more delivered quickly to your home with unbeatable prices and zero hassle.
          </p>

          <div className="hero-actions">
            <button className="hero-shop-btn" onClick={() => window.scrollTo({ top: 700, behavior: 'smooth' })}>
              Shop Now <ArrowRight size={18} />
            </button>
          </div>

          {/* Feature Highlights */}
          <div className="hero-features">
            <div className="feature-item">
              <Clock size={20} className="feature-icon" />
              <span>10-Min Delivery</span>
            </div>
            <div className="feature-item">
              <ShieldCheck size={20} className="feature-icon" />
              <span>100% Freshness Guarantee</span>
            </div>
          </div>
        </div>

        {/* Right Graphic / Image Area */}
        <div className="hero-image-wrapper">
          <div className="hero-image-card">
            <div className="floating-badge top-badge">
              <span>⚡ Fresh & Fast</span>
            </div>
            <img 
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80" 
              alt="Fresh groceries basket" 
              className="hero-main-img"
            />
            <div className="floating-badge bottom-badge">
              <span>🥬 Organic Vegetables Daily</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default HeroBanner;