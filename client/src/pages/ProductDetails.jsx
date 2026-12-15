import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Clock,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { getProductById, getProducts } from "../services/productService.js";
import ProductCard from "../components/product/ProductCard.jsx";
import "./ProductDetails.css";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [imgSrc, setImgSrc] = useState(FALLBACK_IMAGE);
  const [confirmationMsg, setConfirmationMsg] = useState("");

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        setError("");
        setProduct(null);
        setRelatedProducts([]);

        const fetchedProduct = await getProductById(id);

        setProduct(fetchedProduct);
        setImgSrc(fetchedProduct.image || FALLBACK_IMAGE);

        const allProducts = await getProducts();

        const related = allProducts
          .filter(
            (item) =>
              item.category === fetchedProduct.category &&
              item._id !== fetchedProduct._id
          )
          .slice(0, 4);

        setRelatedProducts(related);
      } catch (err) {
        console.error("Error loading product details:", err);
        setError(err.message || "Unable to load product details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();

    setQuantity(1);
    setConfirmationMsg("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  if (loading) {
    return (
      <div className="product-details-page">
        <div className="product-details-container">
          <p>Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-details-page">
        <div className="product-details-container">
          <div className="product-not-found">
            <span className="not-found-badge">404 · Item Not Found</span>
            <h1 className="not-found-title">
              {error ? "Unable to Load Product" : "Product Not Found"}
            </h1>
            <p className="not-found-text">
              {error ||
                "Sorry, we couldn't find the grocery item you're looking for."}
            </p>
            <button
              type="button"
              className="back-to-products-btn"
              onClick={() => navigate("/products")}
            >
              <ArrowLeft size={18} />
              <span>Back to All Products</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const {
    name,
    category,
    quantity: packSize,
    sellingPrice,
    originalPrice,
    discount,
    description,
  } = product;

  const displayPrice = sellingPrice ?? product.price;

  const productDescription =
    description ||
    `Fresh ${name.toLowerCase()} (${packSize}) sourced for QuickBasket daily delivery. Hand-picked for quality and packed with care.`;

  const handleDecrease = () => {
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
  };

  const handleIncrease = () => {
    if (product.stock > 0 && quantity < product.stock) {
      setQuantity((prev) => prev + 1);
    }
  };


    const handleAddToCart = async () => {
      try {
        setConfirmationMsg("");

        await addToCart(product, quantity);

        const totalForItem = displayPrice * quantity;

        setConfirmationMsg(
          `Added ${quantity} × ${name} (${packSize}) — ₹${totalForItem} to your cart!`
        );
      } catch (error) {
        console.error("Add to cart error:", error);

        setConfirmationMsg(
          error.message || "Unable to add product to cart. Please try again."
        );
      }
    };


  return (
    <div className="product-details-page">
      <div className="product-details-container">
        <button
          type="button"
          className="breadcrumb-back-btn"
          onClick={() => navigate("/products")}
        >
          <ArrowLeft size={17} />
          <span>Back to All Products</span>
        </button>

        <div className="product-details-card">
          <div className="details-image-column">
            {discount > 0 && (
              <span className="details-discount-badge">{discount}% OFF</span>
            )}

            <div className="details-image-box">
              <img
                src={imgSrc}
                alt={name}
                className="details-main-image"
                onError={() => {
                  if (imgSrc !== FALLBACK_IMAGE) {
                    setImgSrc(FALLBACK_IMAGE);
                  }
                }}
              />
            </div>
          </div>

          <div className="details-info-column">
            <span className="details-category-pill">{category}</span>

            <h1 className="details-title">{name}</h1>
            <p className="details-pack-size">Pack size: {packSize}</p>

            <div className="details-pricing-row">
              <span className="details-selling-price">
                ₹{displayPrice}
              </span>

              {originalPrice > displayPrice && (
                <>
                  <span className="details-mrp">
                    MRP ₹{originalPrice}
                  </span>
                  <span className="details-savings-text">
                    Save ₹{originalPrice - displayPrice}
                  </span>
                </>
              )}
            </div>

            <p className="details-tax-note">
              (Inclusive of all taxes)
            </p>

            <div className="details-description-block">
              <h2 className="details-subheading">
                About this product
              </h2>
              <p className="details-description">
                {productDescription}
              </p>
            </div>

            <div className="details-purchase-actions">
              <div className="quantity-selector-group">
                <span className="quantity-label">Quantity</span>

                <div
                  className="quantity-stepper"
                  role="group"
                  aria-label="Quantity selector"
                >
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={handleDecrease}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={16} />
                  </button>

                  <span className="qty-value" aria-live="polite">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    className="qty-btn"
                    onClick={handleIncrease}
                    disabled={
                      product.stock !== undefined &&
                      quantity >= product.stock
                    }
                    aria-label="Increase quantity"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="details-add-to-cart-btn"
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
              >
                <ShoppingBag size={19} />
                <span>
                  {product.stock <= 0
                    ? "Out of Stock"
                    : `Add to Cart · ₹${displayPrice * quantity}`}
                </span>
              </button>
            </div>

            {confirmationMsg && (
              <div
                className="details-confirmation-banner"
                role="status"
              >
                <CheckCircle2
                  size={18}
                  className="confirmation-icon"
                />
                <span>{confirmationMsg}</span>
              </div>
            )}

            <div className="details-perks">
              <div className="perk-item">
                <Clock size={18} className="perk-icon" />
                <span>Fast doorstep delivery</span>
              </div>

              <div className="perk-item">
                <ShieldCheck size={18} className="perk-icon" />
                <span>Quality checked essentials</span>
              </div>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section
            className="related-products-section"
            aria-labelledby="related-heading"
          >
            <div className="related-header">
              <h2 id="related-heading" className="related-title">
                More in {category}
              </h2>

              <p className="related-subtitle">
                Other popular picks from the same category
              </p>
            </div>

            <div className="related-products-grid">
              {relatedProducts.map((relatedItem) => (
                <ProductCard
                  key={relatedItem._id}
                  product={relatedItem}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;