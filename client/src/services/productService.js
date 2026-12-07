const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Common product API request function
const productRequest = async (endpoint, options = {}, token = null) => {
  const response = await fetch(`${API_URL}/products${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
      ...options.headers,
    },
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.message || "Product request failed.");
  }

  return payload;
};

// 1. Get all products
const getProducts = async () => {
  try {
    const payload = await productRequest("");

    if (Array.isArray(payload.data)) {
      return payload.data;
    }

    if (Array.isArray(payload.products)) {
      return payload.products;
    }

    return [];
  } catch (error) {
    console.error("Error fetching products:", error);
    throw error;
  }
};

// 2. Get a single product
const getProductById = async (id) => {
  try {
    const payload = await productRequest(`/${id}`);

    return payload.data || payload.product || payload;
  } catch (error) {
    console.error("Error fetching product:", error);
    throw error;
  }
};

// 3. Create a product (Admin only)
const createProduct = async (token, productData) => {
  return productRequest(
    "",
    {
      method: "POST",
      body: JSON.stringify(productData),
    },
    token
  );
};

// 4. Update a product (Admin only)
const updateProduct = async (token, productId, productData) => {
  return productRequest(
    `/${productId}`,
    {
      method: "PUT",
      body: JSON.stringify(productData),
    },
    token
  );
};

// 5. Delete a product (Admin only)
const deleteProduct = async (token, productId) => {
  return productRequest(
    `/${productId}`,
    {
      method: "DELETE",
    },
    token
  );
};

export {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};