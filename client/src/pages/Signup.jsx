import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Zap,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import "./Signup.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;

const Signup = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const cleanedPhone = phone.replace(/\s+/g, "");

    if (!trimmedName) {
      errors.name = "Full name is required.";
    }

    if (!trimmedEmail) {
      errors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }

    if (!cleanedPhone) {
      errors.phone = "Mobile number is required.";
    } else if (!INDIAN_PHONE_REGEX.test(cleanedPhone)) {
      errors.phone =
        "Enter a valid 10-digit Indian mobile number (starting with 6–9).";
    }

    if (!password) {
      errors.password = "Password is required.";
    } else if (password.length < 8) {
      errors.password = "Password must be at least 8 characters long.";
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      errors.confirmPassword = "Passwords do not match.";
    }

    return errors;
  };

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setFormError("");

  const errors = validate();
  setFieldErrors(errors);

  if (Object.keys(errors).length > 0) return;

  setIsSubmitting(true);

  try {
    const result = await signup({
      name,
      email,
      phone: phone.replace(/\s+/g, ""),
      password,
    });

    if (!result.success) {
      setFormError(result.error || "Could not create account.");
      return;
    }

    navigate("/");
  } catch (error) {
    setFormError(error.message || "Could not create account.");
  } finally {
    setIsSubmitting(false);
  }
};

  return (
    <div className="signup-page">
      <div className="signup-container">
        <button
          type="button"
          className="signup-back-btn"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={17} />
          <span>Back to Home</span>
        </button>

        <div className="signup-card">
          <div className="signup-header">
            <div className="signup-logo-row">
              <span className="signup-logo-icon">
                <Zap size={20} />
              </span>
              <span className="signup-brand-name">QuickBasket</span>
            </div>
            <span className="signup-badge">New Member Pass</span>
            <h1 className="signup-title">Create your account</h1>
            <p className="signup-subtitle">
              Sign up for quick doorstep grocery delivery in minutes.
            </p>
          </div>

          {formError && (
            <div className="signup-alert-error" role="alert">
              <AlertCircle size={18} className="signup-alert-icon" />
              <span>{formError}</span>
            </div>
          )}

          <form className="signup-form" onSubmit={handleSubmit} noValidate>
            <div className="signup-field">
              <label htmlFor="signup-name" className="signup-label">
                Full Name
              </label>
              <div className="signup-input-wrapper">
                <User size={18} className="signup-input-icon" />
                <input
                  id="signup-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError("name");
                  }}
                  placeholder="Aarav Sharma"
                  className={`signup-input ${
                    fieldErrors.name ? "has-error" : ""
                  }`}
                  autoComplete="name"
                />
              </div>
              {fieldErrors.name && (
                <span className="signup-field-error">{fieldErrors.name}</span>
              )}
            </div>

            <div className="signup-field">
              <label htmlFor="signup-email" className="signup-label">
                Email Address
              </label>
              <div className="signup-input-wrapper">
                <Mail size={18} className="signup-input-icon" />
                <input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError("email");
                  }}
                  placeholder="aarav@example.com"
                  className={`signup-input ${
                    fieldErrors.email ? "has-error" : ""
                  }`}
                  autoComplete="email"
                />
              </div>
              {fieldErrors.email && (
                <span className="signup-field-error">{fieldErrors.email}</span>
              )}
            </div>

            <div className="signup-field">
              <label htmlFor="signup-phone" className="signup-label">
                Mobile Number (10-digit Indian)
              </label>
              <div className="signup-input-wrapper">
                <Phone size={18} className="signup-input-icon" />
                <input
                  id="signup-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/\D/g, "");
                    setPhone(digitsOnly);
                    clearFieldError("phone");
                  }}
                  placeholder="9876543210"
                  className={`signup-input ${
                    fieldErrors.phone ? "has-error" : ""
                  }`}
                  autoComplete="tel-national"
                />
              </div>
              {fieldErrors.phone && (
                <span className="signup-field-error">{fieldErrors.phone}</span>
              )}
            </div>

            <div className="signup-field">
              <label htmlFor="signup-password" className="signup-label">
                Password
              </label>
              <div className="signup-input-wrapper has-toggle">
                <Lock size={18} className="signup-input-icon" />
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError("password");
                  }}
                  placeholder="At least 8 characters"
                  className={`signup-input ${
                    fieldErrors.password ? "has-error" : ""
                  }`}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="signup-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {fieldErrors.password && (
                <span className="signup-field-error">
                  {fieldErrors.password}
                </span>
              )}
            </div>

            <div className="signup-field">
              <label
                htmlFor="signup-confirm-password"
                className="signup-label"
              >
                Confirm Password
              </label>
              <div className="signup-input-wrapper has-toggle">
                <Lock size={18} className="signup-input-icon" />
                <input
                  id="signup-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    clearFieldError("confirmPassword");
                  }}
                  placeholder="Re-enter your password"
                  className={`signup-input ${
                    fieldErrors.confirmPassword ? "has-error" : ""
                  }`}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="signup-toggle-btn"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <span className="signup-field-error">
                  {fieldErrors.confirmPassword}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="signup-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="signup-switch-text">
            Already have an account?{" "}
            <Link to="/login" className="signup-switch-link">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;