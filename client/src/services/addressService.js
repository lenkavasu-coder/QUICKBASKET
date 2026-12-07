const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Common function for authenticated address requests
const addressRequest = async (endpoint, token, options = {}) => {
  const response = await fetch(`${API_URL}/addresses${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Address request failed.");
  }

  return data;
};

// GET ALL ADDRESSES
const getAddresses = (token) => {
  return addressRequest("", token);
};

// ADD ADDRESS
const addAddress = (token, addressData) => {
  return addressRequest("", token, {
    method: "POST",
    body: JSON.stringify(addressData),
  });
};

// UPDATE ADDRESS
const updateAddress = (token, addressId, addressData) => {
  return addressRequest(`/${addressId}`, token, {
    method: "PUT",
    body: JSON.stringify(addressData),
  });
};

// DELETE ADDRESS
const deleteAddress = (token, addressId) => {
  return addressRequest(`/${addressId}`, token, {
    method: "DELETE",
  });
};

// SET DEFAULT ADDRESS
const setDefaultAddress = (token, addressId) => {
  return addressRequest(`/${addressId}/default`, token, {
    method: "PATCH",
  });
};

export {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};