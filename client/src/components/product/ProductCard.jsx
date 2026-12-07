import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Check } from "lucide-react";
import { useCart } from "../../context/CartContext.jsx";
import "./ProductCard.css";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80";

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const {
    _id,
    id,
    name,
    image,
    quantity,
    sellingPrice,
    price,
    originalPrice,
    discount,
    isActive,
    stock,
  } = product;

  const isAvailable = isActive !== false;
  const isLowStock = isAvailable && Number(stock) > 0 && Number(stock) <= 10;
  const displayPrice = sellingPrice ?? price;

  const [imgSrc, setImgSrc] = useState(image || FALLBACK_IMAGE);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!addedFeedback) return;
    const timer = setTimeout(() => setAddedFeedback(false), 1600);
    return () => clearTimeout(timer);
  }, [addedFeedback]);

  const handleCardClick = () => {
    const productId = _id || id;

    if (productId) {
      navigate(`/products/${productId}`);
    }
  };

  const handleImageError = () => {
    if (imgSrc !== FALLBACK_IMAGE) {
      setImgSrc(FALLBACK_IMAGE);
    }
  };

  const handleAddClick = (e) => {
    e.stopPropagation();

    if (!isAvailable) return;

    addToCart(product, 1);
    setAddedFeedback(true);
  };

  return (
    <article
      className="product-card"
      onClick={handleCardClick}
      style={{ cursor: "pointer" }}
    >
      {discount > 0 && (
        <span className="product-discount-badge">{discount}% OFF</span>
      )}

      <div className="product-img-wrapper">
        <img
          src={imgSrc}
          alt={name}
          className="product-img"
          onError={handleImageError}
          loading="lazy"
        />

        {!isAvailable && (
          <span className="product-unavailable-badge">
            Currently Unavailable
          </span>
        )}
      </div>

      <div className="product-details">
        <span className="product-quantity">{quantity}</span>
        {isLowStock && (
          <span className="product-low-stock">
            Only {stock} left!
          </span>
        )}

        <h3 className="product-name" title={name}>
          {name}
        </h3>

        <div className="product-footer">
          <div className="product-pricing">
            <span className="selling-price">₹{displayPrice}</span>

            {originalPrice > displayPrice && (
              <span className="original-price">₹{originalPrice}</span>
            )}
          </div>

          <button
            type="button"
            className="product-add-btn"
            onClick={handleAddClick}
            disabled={!isAvailable}
            aria-label={
              isAvailable ? `Add ${name} to cart` : `${name} is unavailable`
            }
          >
            {!isAvailable ? (
              <span>Unavailable</span>
            ) : addedFeedback ? (
              <>
                <Check size={16} strokeWidth={2.5} />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus size={16} strokeWidth={2.5} />
                <span>Add</span>
              </>
            )}
          </button>
        </div>

        {addedFeedback && (
          <p
            className="product-added-msg"
            role="status"
            style={{
              margin: "0.45rem 0 0",
              fontSize: "0.78rem",
              fontWeight: 600,
              color: "var(--primary-green, #16a34a)",
            }}
          >
            Added to cart!
          </p>
        )}
      </div>
    </article>
  );
};

export default ProductCard;