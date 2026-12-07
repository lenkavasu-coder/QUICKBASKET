import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Zap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import "./Login.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [googleNotice, setGoogleNotice] = useState("");

  const validate = () => {
    const errors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }

    if (!password) {
      errors.password = "Password is required.";
    }

    return errors;
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  setFormError("");
  setGoogleNotice("");

  const errors = validate();
  setFieldErrors(errors);

  if (Object.keys(errors).length > 0) return;

  try {
    setIsSubmitting(true);

    // Call backend login API through AuthContext
    const result = await login(email, password);

    if (!result.success) {
      setFormError(result.error || "Unable to log in.");
      return;
    }

    // Login successful
    // Redirect based on the logged-in user's role
    if (result.user?.role === "admin") {
      navigate("/admin", { replace: true });
    } else {
      navigate("/", { replace: true });
    }
  } catch (error) {
    setFormError("Something went wrong. Please try again.");
  } finally {
    setIsSubmitting(false);
  }
};

  const handleGooglePlaceholder = () => {
    setGoogleNotice(
      "Google sign-in UI preview only — OAuth will be connected with the backend."
    );
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <button
          type="button"
          className="auth-back-btn"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={17} />
          <span>Back to Home</span>
        </button>

        <div className="auth-card">
          <div className="auth-brand-header">
            <div className="auth-logo-row">
              <span className="auth-logo-icon">
                <Zap size={20} />
              </span>
              <span className="auth-brand-name">QuickBasket</span>
            </div>
            <span className="auth-badge">10-Min Grocery Delivery</span>
            <h1 className="auth-title">Welcome back</h1>
            <p className="auth-subtitle">
              Log in to order fresh groceries and daily essentials faster.
            </p>
          </div>

          {formError && (
            <div className="auth-alert-error" role="alert">
              <AlertCircle size={18} className="auth-alert-icon" />
              <span>{formError}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label htmlFor="login-email" className="auth-label">
                Email Address
              </label>
              <div className="auth-input-wrapper">
                <Mail size={18} className="auth-input-icon" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: "" }));
                    }
                  }}
                  placeholder="you@example.com"
                  className={`auth-input ${fieldErrors.email ? "has-error" : ""}`}
                  autoComplete="email"
                />
              </div>
              {fieldErrors.email && (
                <span className="auth-field-error">{fieldErrors.email}</span>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="login-password" className="auth-label">
                Password
              </label>
              <div className="auth-input-wrapper has-toggle">
                <Lock size={18} className="auth-input-icon" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: "" }));
                    }
                  }}
                  placeholder="Enter your password"
                  className={`auth-input ${
                    fieldErrors.password ? "has-error" : ""
                  }`}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="auth-toggle-visibility"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {fieldErrors.password && (
                <span className="auth-field-error">{fieldErrors.password}</span>
              )}
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <button
            type="button"
            className="auth-google-btn"
            onClick={handleGooglePlaceholder}
          >
            <span className="google-g-badge" aria-hidden="true">
              G
            </span>
            <span>Continue with Google</span>
          </button>

          {googleNotice && (
            <p className="auth-google-notice" role="status">
              {googleNotice}
            </p>
          )}

          <p className="auth-switch-text">
            New to QuickBasket?{" "}
            <Link to="/signup" className="auth-switch-link">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;