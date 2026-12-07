import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  ClipboardList,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  MapPin,
  Plus,
  Shield,
  Star,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useOrders } from "../context/OrderContext.jsx";
import { changePassword } from "../services/authService";
import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "../services/addressService";
import "./Profile.css";


const EMPTY_ADDRESS = {
  fullName: "",
  phone: "",
  houseNo: "",
  street: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
  isDefault: false,
};

const getUserAddressKey = (user) => {
  const identifier = user?.id || user?.email || "guest";
  return `user_${String(identifier).toLowerCase()}`;
};

const readAddressesForUser = (user) => {
  if (!user) return [];
  try {
    const raw = localStorage.getItem(ADDRESSES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return [];
    const bucketKey = getUserAddressKey(user);
    const list = Array.isArray(parsed[bucketKey]) ? parsed[bucketKey] : [];

    // Ensure at most one address is marked default
    let foundDefault = false;
    return list.map((addr) => {
      if (addr.isDefault && !foundDefault) {
        foundDefault = true;
        return { ...addr, isDefault: true };
      }
      return { ...addr, isDefault: false };
    });
  } catch (error) {
    console.error("Failed to read addresses from localStorage:", error);
    return [];
  }
};


const Profile = () => {
  const navigate = useNavigate();
  const { user, token, logout, updateUser } = useAuth();
  const { orders } = useOrders();

  const [activeTab, setActiveTab] = useState("personal");

  // A. Personal Information state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [profileMessage, setProfileMessage] = useState(null);

  // B. Saved Addresses state (scoped per logged-in user)
  const [addresses, setAddresses] = useState([]);
  const [isAddressFormOpen, setIsAddressFormOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [addressErrors, setAddressErrors] = useState({});
  const [addressNotice, setAddressNotice] = useState("");

  // D. Account Settings (demo password change)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordFeedback, setPasswordFeedback] = useState(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
  currentPassword: false,
  newPassword: false,
  confirmPassword: false,
});

  useEffect(() => {
  if (!user || !token) return;

  setProfileForm({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone ? String(user.phone).replace(/\D/g, "").slice(0, 10) : "",
  });

  const loadAddresses = async () => {
    try {
      const response = await getAddresses(token);

      const formattedAddresses = response.data.map((address) => {
        const addressParts = (address.addressLine || "")
          .split(",")
          .map((part) => part.trim());

        return {
          id: address._id,
          fullName: address.fullName,
          phone: address.phone,
          houseNo: addressParts[0] || "",
          street: addressParts[1] || "",
          landmark: addressParts.slice(2).join(", "),
          city: address.city,
          state: address.state,
          pincode: address.pincode,
          isDefault: address.isDefault,
        };
      });

      setAddresses(formattedAddresses);
    } catch (error) {
      console.error("Failed to load addresses:", error);
      setAddressNotice(error.message || "Unable to load saved addresses.");
    }
  };

  loadAddresses();
}, [user, token]);

  const orderCount = useMemo(() => {
    if (!user?.id || !Array.isArray(orders)) return 0;
    const currentUserId = String(user.id);
    return orders.filter(
      (order) => Boolean(order?.userId) && String(order.userId) === currentUserId
    ).length;
  }, [orders, user]);

 

  // Personal info handlers
  const handleStartEditProfile = () => {
    setProfileMessage(null);
    setProfileForm({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone ? String(user.phone).replace(/\D/g, "").slice(0, 10) : "",
    });
    setIsEditingProfile(true);
  };

  const handleCancelEditProfile = () => {
    setProfileMessage(null);
    setIsEditingProfile(false);
    setProfileForm({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone ? String(user.phone).replace(/\D/g, "").slice(0, 10) : "",
    });
  };

  const handleSaveProfile = async (e) => {
  e.preventDefault();

  setProfileMessage({ type: "", text: "" });

  if (typeof updateUser !== "function") {
    setProfileMessage({
      type: "error",
      text: "Profile update is currently unavailable.",
    });
    return;
  }

  try {
    const result = await updateUser({
      name: profileForm.name,
      phone: profileForm.phone,
    });

    if (result.success) {
      setIsEditingProfile(false);

      setProfileMessage({
        type: "success",
        text: "Profile details updated successfully.",
      });
    } else {
      setProfileMessage({
        type: "error",
        text: result.error || "Could not update profile.",
      });
    }
  } catch (error) {
    setProfileMessage({
      type: "error",
      text: "Something went wrong while updating your profile.",
    });
  }
};

  // Address handlers
  const openAddAddress = () => {
    setAddressErrors({});
    setAddressNotice("");
    setEditingAddressId(null);
    setAddressForm({
      ...EMPTY_ADDRESS,
      fullName: user?.name || "",
      phone: user?.phone ? String(user.phone).replace(/\D/g, "").slice(0, 10) : "",
      isDefault: addresses.length === 0,
    });
    setIsAddressFormOpen(true);
  };

  const openEditAddress = (addr) => {
    setAddressErrors({});
    setAddressNotice("");
    setEditingAddressId(addr.id);
    setAddressForm({
      fullName: addr.fullName || "",
      phone: addr.phone || "",
      houseNo: addr.houseNo || "",
      street: addr.street || "",
      landmark: addr.landmark || "",
      city: addr.city || "",
      state: addr.state || "",
      pincode: addr.pincode || "",
      isDefault: Boolean(addr.isDefault),
    });
    setIsAddressFormOpen(true);
  };

  const closeAddressForm = () => {
    setIsAddressFormOpen(false);
    setEditingAddressId(null);
    setAddressErrors({});
  };

  const handleAddressInput = (e) => {
    const { name, value, type, checked } = e.target;
    let nextVal = type === "checkbox" ? checked : value;

    if (name === "phone") {
      nextVal = value.replace(/\D/g, "").slice(0, 10);
    } else if (name === "pincode") {
      nextVal = value.replace(/\D/g, "").slice(0, 6);
    }

    setAddressForm((prev) => ({ ...prev, [name]: nextVal }));

    if (addressErrors[name]) {
      setAddressErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const validateAddress = (values) => {
    const errs = {};
    if (!values.fullName.trim()) errs.fullName = "Full name is required.";
    if (!/^[6-9]\d{9}$/.test(values.phone.trim())) {
      errs.phone = "Enter a valid 10-digit mobile number (starting with 6–9).";
    }
    if (!values.houseNo.trim()) errs.houseNo = "House/Flat number is required.";
    if (!values.street.trim()) errs.street = "Street/Area is required.";
    if (!values.city.trim()) errs.city = "City is required.";
    if (!values.state.trim()) errs.state = "State is required.";
    if (!/^[1-9]\d{5}$/.test(values.pincode.trim())) {
      errs.pincode = "Enter a valid 6-digit Indian pincode.";
    }
    return errs;
  };

  const handleSaveAddress = async (e) => {
  e.preventDefault();

  const errs = validateAddress(addressForm);

  if (Object.keys(errs).length > 0) {
    setAddressErrors(errs);
    return;
  }

  const cleanedAddress = {
    fullName: addressForm.fullName.trim(),
    phone: addressForm.phone.trim(),

    addressLine: [
      addressForm.houseNo.trim(),
      addressForm.street.trim(),
      addressForm.landmark.trim(),
    ]
      .filter(Boolean)
      .join(", "),

    city: addressForm.city.trim(),
    state: addressForm.state.trim(),
    pincode: addressForm.pincode.trim(),
    addressType: "Home",
    isDefault: Boolean(addressForm.isDefault),
  };

  try {
    if (!token) {
      setAddressNotice("Please log in again.");
      return;
    }

    let response;

    if (editingAddressId) {
      // Update an existing address in MongoDB
      response = await updateAddress(
        token,
        editingAddressId,
        cleanedAddress
      );
    } else {
      // Add a new address to MongoDB
      response = await addAddress(token, cleanedAddress);
    }

    // Update the frontend using the backend response
    const formattedAddresses = response.data.map((address) => {
      const addressParts = (address.addressLine || "")
        .split(",")
        .map((part) => part.trim());

      return {
        id: address._id,
        fullName: address.fullName,
        phone: address.phone,
        houseNo: addressParts[0] || "",
        street: addressParts[1] || "",
        landmark: addressParts.slice(2).join(", "),
        city: address.city,
        state: address.state,
        pincode: address.pincode,
        isDefault: address.isDefault,
      };
    });

    setAddresses(formattedAddresses);

    setAddressNotice(
      editingAddressId
        ? "Address updated successfully."
        : "New address saved successfully."
    );

    closeAddressForm();
  } catch (error) {
    console.error("Address operation failed:", error);
    setAddressNotice(error.message || "Unable to save address.");
  }
};


  const handleDeleteAddress = async (addressId) => {
  try {
    if (!token) {
      setAddressNotice("Please log in again.");
      return;
    }

    // Delete the address from MongoDB
    const response = await deleteAddress(token, addressId);

    let updatedAddresses = response.data;

    // If no default address remains, assign the first address as default
    if (
      updatedAddresses.length > 0 &&
      !updatedAddresses.some((address) => address.isDefault)
    ) {
      const defaultResponse = await setDefaultAddress(
        token,
        updatedAddresses[0]._id
      );

      updatedAddresses = defaultResponse.data;
    }

    // Convert backend data into the format used by the UI
    const formattedAddresses = updatedAddresses.map((address) => {
      const addressParts = (address.addressLine || "")
        .split(",")
        .map((part) => part.trim());

      return {
        id: address._id,
        fullName: address.fullName,
        phone: address.phone,
        houseNo: addressParts[0] || "",
        street: addressParts[1] || "",
        landmark: addressParts.slice(2).join(", "),
        city: address.city,
        state: address.state,
        pincode: address.pincode,
        isDefault: address.isDefault,
      };
    });

    setAddresses(formattedAddresses);
    setAddressNotice("Address removed successfully.");
  } catch (error) {
    console.error("Failed to delete address:", error);
    setAddressNotice(error.message || "Unable to delete address.");
  }
};

  const handleSetDefaultAddress = async (addressId) => {
  try {
    if (!token) {
      setAddressNotice("Please log in again.");
      return;
    }

    // Update the default address in MongoDB
    const response = await setDefaultAddress(token, addressId);

    // Convert backend response into the format used by the UI
    const formattedAddresses = response.data.map((address) => {
      const addressParts = (address.addressLine || "")
        .split(",")
        .map((part) => part.trim());

      return {
        id: address._id,
        fullName: address.fullName,
        phone: address.phone,
        houseNo: addressParts[0] || "",
        street: addressParts[1] || "",
        landmark: addressParts.slice(2).join(", "),
        city: address.city,
        state: address.state,
        pincode: address.pincode,
        isDefault: address.isDefault,
      };
    });

    setAddresses(formattedAddresses);

    setAddressNotice("Default delivery address updated successfully.");
  } catch (error) {
    console.error("Failed to update default address:", error);
    setAddressNotice(error.message || "Unable to update default address.");
  }
};
  // Account settings handlers
  const handleLogoutClick = () => {
    logout();
    navigate("/login");
  };

 const handlePasswordChangeSubmit = async (e) => {
  e.preventDefault();
  console.log("PASSWORD FORM SUBMITTED");
  setPasswordFeedback(null);

  if (!token) {
    setPasswordFeedback({
      type: "error",
      text: "Your session has expired. Please log in again.",
    });
    return;
  }

  if (!passwordForm.currentPassword || !passwordForm.newPassword) {
    setPasswordFeedback({
      type: "error",
      text: "Please enter both your current and new password.",
    });
    return;
  }

  if (passwordForm.newPassword.length < 8) {
    setPasswordFeedback({
      type: "error",
      text: "New password must be at least 8 characters.",
    });
    return;
  }

  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    setPasswordFeedback({
      type: "error",
      text: "New password and confirmation do not match.",
    });
    return;
  }

  try {
    setIsChangingPassword(true);

    const response = await changePassword(token, {
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword,
    });

    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    setPasswordFeedback({
      type: "success",
      text: response.message || "Password changed successfully.",
    });

  } catch (error) {
    setPasswordFeedback({
      type: "error",
      text: error.message || "Unable to change password.",
    });
  } finally {
    setIsChangingPassword(false);
  }
};

  return (
    <section className="profile-page" aria-labelledby="profile-heading">
      <div className="profile-container">
        {/* Sidebar */}
        <aside className="profile-sidebar" aria-label="Profile sections">
          <div className="profile-user-summary">
            <div className="profile-avatar" aria-hidden="true">
              {(user?.name || "Q").charAt(0).toUpperCase()}
            </div>
            <div className="profile-user-meta">
              <h1 id="profile-heading">{user?.name || "QuickBasket Member"}</h1>
              <p>{user?.email}</p>
            </div>
          </div>

          <nav className="profile-nav-list">
            <button
              type="button"
              className={`profile-nav-btn ${activeTab === "personal" ? "is-active" : ""}`}
              onClick={() => setActiveTab("personal")}
            >
              <User size={18} />
              <span>Personal Information</span>
            </button>

            <button
              type="button"
              className={`profile-nav-btn ${activeTab === "addresses" ? "is-active" : ""}`}
              onClick={() => setActiveTab("addresses")}
            >
              <MapPin size={18} />
              <span>Saved Addresses</span>
              <span className="profile-nav-count">{addresses.length}</span>
            </button>

            <button
              type="button"
              className={`profile-nav-btn ${activeTab === "orders" ? "is-active" : ""}`}
              onClick={() => setActiveTab("orders")}
            >
              <ClipboardList size={18} />
              <span>My Orders</span>
              <span className="profile-nav-count">{orderCount}</span>
            </button>

            <button
              type="button"
              className={`profile-nav-btn ${activeTab === "settings" ? "is-active" : ""}`}
              onClick={() => setActiveTab("settings")}
            >
              <Shield size={18} />
              <span>Account Settings</span>
            </button>
          </nav>

          <button
            type="button"
            className="profile-sidebar-logout"
            onClick={handleLogoutClick}
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </aside>

        {/* Main Content Area */}
        <div className="profile-main-column">
          {/* A. Personal Information */}
          <div className="profile-card" id="personal-info">
            <div className="profile-card-header">
              <div className="profile-card-title-group">
                <User size={20} className="profile-icon-green" />
                <div>
                  <h2>Personal Information</h2>
                  <p>Manage your account contact details</p>
                </div>
              </div>

              {!isEditingProfile && (
                <button
                  type="button"
                  className="profile-btn-outline"
                  onClick={handleStartEditProfile}
                >
                  <Edit3 size={15} />
                  <span>Edit Profile</span>
                </button>
              )}
            </div>

            {profileMessage && (
              <div
                className={`profile-alert ${
                  profileMessage.type === "success" ? "is-success" : "is-error"
                }`}
                role="status"
              >
                {profileMessage.text}
              </div>
            )}

            {isEditingProfile ? (
              <form className="profile-form" onSubmit={handleSaveProfile}>
                <div className="profile-grid-2">
                  <div className="profile-field">
                    <label htmlFor="profile-name">Full Name</label>
                    <input
                      id="profile-name"
                      name="name"
                      type="text"
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      required
                    />
                  </div>

                  <div className="profile-field">
                    <label htmlFor="profile-email">Email Address</label>
                    <input
                      id="profile-email"
                      name="email"
                      type="email"
                      value={profileForm.email}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      required
                    />
                  </div>

                  <div className="profile-field profile-field-full">
                    <label htmlFor="profile-phone">Mobile Number</label>
                    <input
                      id="profile-phone"
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      placeholder="10-digit mobile number"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm((prev) => ({
                          ...prev,
                          phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="profile-form-actions">
                  <button type="submit" className="profile-btn-primary">
                    Save Changes
                  </button>
                  <button
                    type="button"
                    className="profile-btn-secondary"
                    onClick={handleCancelEditProfile}
                  >
                    <X size={15} />
                    <span>Cancel</span>
                  </button>
                </div>
              </form>
            ) : (
              <dl className="profile-info-list">
                <div className="profile-info-row">
                  <dt>Full Name</dt>
                  <dd>{user?.name || "Not provided"}</dd>
                </div>
                <div className="profile-info-row">
                  <dt>Email</dt>
                  <dd>{user?.email || "Not provided"}</dd>
                </div>
                <div className="profile-info-row">
                  <dt>Mobile Number</dt>
                  <dd>{user?.phone ? `+91 ${user.phone}` : "Not provided"}</dd>
                </div>
              </dl>
            )}
          </div>

          {/* B. Saved Addresses */}
          <div className="profile-card" id="saved-addresses">
            <div className="profile-card-header">
              <div className="profile-card-title-group">
                <MapPin size={20} className="profile-icon-green" />
                <div>
                  <h2>Saved Addresses</h2>
                  <p>Delivery addresses saved for your account</p>
                </div>
              </div>

              {!isAddressFormOpen && (
                <button
                  type="button"
                  className="profile-btn-primary"
                  onClick={openAddAddress}
                >
                  <Plus size={16} />
                  <span>Add New Address</span>
                </button>
              )}
            </div>

            {addressNotice && (
              <div className="profile-alert is-success" role="status">
                {addressNotice}
              </div>
            )}

            {isAddressFormOpen && (
              <form className="address-editor-box" onSubmit={handleSaveAddress} noValidate>
                <h3>{editingAddressId ? "Edit Address" : "Add New Address"}</h3>

                <div className="profile-grid-2">
                  <div className="profile-field">
                    <label htmlFor="addr-fullName">Full Name *</label>
                    <input
                      id="addr-fullName"
                      name="fullName"
                      type="text"
                      value={addressForm.fullName}
                      onChange={handleAddressInput}
                    />
                    {addressErrors.fullName && (
                      <span className="profile-error-text">{addressErrors.fullName}</span>
                    )}
                  </div>

                  <div className="profile-field">
                    <label htmlFor="addr-phone">Mobile Number *</label>
                    <input
                      id="addr-phone"
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      placeholder="10-digit mobile number"
                      value={addressForm.phone}
                      onChange={handleAddressInput}
                    />
                    {addressErrors.phone && (
                      <span className="profile-error-text">{addressErrors.phone}</span>
                    )}
                  </div>

                  <div className="profile-field">
                    <label htmlFor="addr-houseNo">House / Flat Number *</label>
                    <input
                      id="addr-houseNo"
                      name="houseNo"
                      type="text"
                      value={addressForm.houseNo}
                      onChange={handleAddressInput}
                    />
                    {addressErrors.houseNo && (
                      <span className="profile-error-text">{addressErrors.houseNo}</span>
                    )}
                  </div>

                  <div className="profile-field">
                    <label htmlFor="addr-street">Street / Area *</label>
                    <input
                      id="addr-street"
                      name="street"
                      type="text"
                      value={addressForm.street}
                      onChange={handleAddressInput}
                    />
                    {addressErrors.street && (
                      <span className="profile-error-text">{addressErrors.street}</span>
                    )}
                  </div>

                  <div className="profile-field profile-field-full">
                    <label htmlFor="addr-landmark">Landmark (Optional)</label>
                    <input
                      id="addr-landmark"
                      name="landmark"
                      type="text"
                      value={addressForm.landmark}
                      onChange={handleAddressInput}
                    />
                  </div>

                  <div className="profile-field">
                    <label htmlFor="addr-city">City *</label>
                    <input
                      id="addr-city"
                      name="city"
                      type="text"
                      value={addressForm.city}
                      onChange={handleAddressInput}
                    />
                    {addressErrors.city && (
                      <span className="profile-error-text">{addressErrors.city}</span>
                    )}
                  </div>

                  <div className="profile-field">
                    <label htmlFor="addr-state">State *</label>
                    <input
                      id="addr-state"
                      name="state"
                      type="text"
                      value={addressForm.state}
                      onChange={handleAddressInput}
                    />
                    {addressErrors.state && (
                      <span className="profile-error-text">{addressErrors.state}</span>
                    )}
                  </div>

                  <div className="profile-field profile-field-full">
                    <label htmlFor="addr-pincode">Pincode *</label>
                    <input
                      id="addr-pincode"
                      name="pincode"
                      type="text"
                      inputMode="numeric"
                      placeholder="6-digit pincode"
                      value={addressForm.pincode}
                      onChange={handleAddressInput}
                    />
                    {addressErrors.pincode && (
                      <span className="profile-error-text">{addressErrors.pincode}</span>
                    )}
                  </div>
                </div>

                <label className="default-checkbox-label">
                  <input
                    type="checkbox"
                    name="isDefault"
                    checked={Boolean(addressForm.isDefault)}
                    onChange={handleAddressInput}
                  />
                  <span>Set as default delivery address</span>
                </label>

                <div className="profile-form-actions">
                  <button type="submit" className="profile-btn-primary">
                    {editingAddressId ? "Update Address" : "Save Address"}
                  </button>
                  <button
                    type="button"
                    className="profile-btn-secondary"
                    onClick={closeAddressForm}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {addresses.length === 0 ? (
              <div className="profile-empty-box">
                <p>No saved addresses yet. Add a delivery address for faster checkout.</p>
              </div>
            ) : (
              <div className="address-cards-grid">
                {addresses.map((addr) => (
                  <article
                    key={addr.id}
                    className={`address-item-card ${addr.isDefault ? "is-default" : ""}`}
                  >
                    <div className="address-card-top">
                      <strong>{addr.fullName}</strong>
                      {addr.isDefault ? (
                        <span className="default-address-badge">
                          <Star size={13} />
                          <span>Default</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="set-default-link-btn"
                          onClick={() => handleSetDefaultAddress(addr.id)}
                        >
                          Set Default
                        </button>
                      )}
                    </div>

                    <p className="address-card-body">
                      {addr.houseNo}, {addr.street}
                      {addr.landmark ? `, Near ${addr.landmark}` : ""}
                    </p>
                    <p className="address-card-body">
                      {addr.city}, {addr.state} - <strong>{addr.pincode}</strong>
                    </p>
                    <p className="address-card-phone">Mobile: +91 {addr.phone}</p>

                    <div className="address-card-actions">
                      <button
                        type="button"
                        className="address-action-btn"
                        onClick={() => openEditAddress(addr)}
                      >
                        <Edit3 size={14} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className="address-action-btn is-danger"
                        onClick={() => handleDeleteAddress(addr.id)}
                      >
                        <Trash2 size={14} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* C. My Orders Shortcut */}
          <div className="profile-card orders-shortcut-card" id="my-orders-shortcut">
            <div className="orders-shortcut-content">
              <div className="profile-card-title-group">
                <ClipboardList size={20} className="profile-icon-green" />
                <div>
                  <h2>My Orders</h2>
                  <p>
                    You have <strong>{orderCount}</strong>{" "}
                    {orderCount === 1 ? "order" : "orders"} recorded in your
                    order history.
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="profile-btn-yellow"
                onClick={() => navigate("/orders")}
              >
                View My Orders
              </button>
            </div>
          </div>

          {/* D. Account Settings */}
          <div className="profile-card" id="account-settings">
            <div className="profile-card-header">
              <div className="profile-card-title-group">
                <KeyRound size={20} className="profile-icon-green" />
                <div>
                  <h2>Account Settings</h2>
                  <p>Manage your password and account security</p>
                </div>
              </div>
            </div>

            {passwordFeedback && (
              <div
                className={`profile-alert ${
                  passwordFeedback.type === "success" ? "is-success" : "is-error"
                }`}
                role="status"
              >
                {passwordFeedback.type === "success" && <CheckCircle2 size={16} />}
                <span>{passwordFeedback.text}</span>
              </div>
            )}

            <form className="profile-form" onSubmit={handlePasswordChangeSubmit}>
              <div className="profile-grid-2">
                <div className="profile-field profile-field-full">
                  <label htmlFor="current-password">Current Password</label>
                  <div className="password-input-wrapper">
                  <input
                    id="current-password"
                    type={showPasswords.currentPassword ? "text" : "password"}
                    placeholder="Enter current password"  
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        currentPassword: e.target.value,
                      }))
                    }
                  />

                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        currentPassword: !prev.currentPassword,
                      }))
                    }
                    aria-label={showPasswords.currentPassword ? "Hide password" : "Show password"}
                  >
                    {showPasswords.currentPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
                </div>

                <div className="profile-field">
                  <label htmlFor="new-password">New Password</label>
                  <div className="password-input-wrapper">
                    <input
                      id="new-password"
                      type={showPasswords.newPassword ? "text" : "password"}
                      placeholder="At least 8 characters"
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm((prev) => ({
                          ...prev,
                          newPassword: e.target.value,
                        }))
                      }
                    />

                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() =>
                        setShowPasswords((prev) => ({
                          ...prev,
                          newPassword: !prev.newPassword,
                        }))
                      }
                      aria-label={showPasswords.newPassword ? "Hide password" : "Show password"}
                    >
                      {showPasswords.newPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                </div>
                </div>

                <div className="profile-field">
                  <label htmlFor="confirm-password">Confirm New Password</label>
                  <div className="password-input-wrapper">
                  <input
                    id="confirm-password"
                    type={showPasswords.confirmPassword ? "text" : "password"}
                    placeholder="Re-enter new password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                  />

                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        confirmPassword: !prev.confirmPassword,
                      }))
                    }
                    aria-label={showPasswords.confirmPassword ? "Hide password" : "Show password"}
                  >
                    {showPasswords.confirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
                </div>
              </div>

              <div className="profile-settings-footer">
                <button
                  type="submit"
                  className="profile-btn-outline"
                  disabled={isChangingPassword}
                >
                  {isChangingPassword ? "Updating..." : "Update Password"}
                </button>

                <button
                  type="button"
                  className="profile-btn-danger"
                  onClick={handleLogoutClick}
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Profile;