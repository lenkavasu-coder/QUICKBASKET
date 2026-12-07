import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import {
  signupUser,
  loginUser,
  updateProfile,
} from "../services/authService";

const SESSION_STORAGE_KEY = "quickbasket_session_v1";
const TOKEN_STORAGE_KEY = "quickbasket_token_v1";

const AuthContext = createContext(null);

// Restore saved session
const getInitialSession = () => {
  try {
    const saved = localStorage.getItem(SESSION_STORAGE_KEY);

    if (!saved) return null;

    const parsed = JSON.parse(saved);

    if (!parsed || !parsed.id || !parsed.email) {
      return null;
    }

    return parsed;
  } catch (error) {
    console.error("Failed to restore session:", error);
    return null;
  }
};

// Restore JWT token
const getInitialToken = () => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch (error) {
    console.error("Failed to restore token:", error);
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getInitialSession);
  const [token, setToken] = useState(getInitialToken);

  // Save user and token whenever they change
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(
          SESSION_STORAGE_KEY,
          JSON.stringify(user)
        );
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }

      if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch (error) {
      console.error("Failed to sync authentication session:", error);
    }
  }, [user, token]);

  // SIGNUP
  const signup = async ({ name, email, phone, password }) => {
  try {
    // Step 1: Register the user
    await signupUser({
      name,
      email,
      phone,
      password,
    });

    // Step 2: Automatically log in the newly registered user
    const loginResponse = await loginUser({
      email,
      password,
    });

    const loggedInUser = loginResponse.user;
    const jwtToken = loginResponse.token;

    if (!loggedInUser || !jwtToken) {
      throw new Error("Registration successful, but automatic login failed.");
    }

    // Step 3: Prepare user details
    const publicUser = {
      id: String(loggedInUser.id || loggedInUser._id),
      name: loggedInUser.name,
      email: loggedInUser.email,
      phone: loggedInUser.phone || phone,
      role: loggedInUser.role,
    };

    // Step 4: Save user and JWT token
    setUser(publicUser);
    setToken(jwtToken);

    return {
      success: true,
      user: publicUser,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

  // LOGIN
  const login = async (email, password) => {
    try {
      const response = await loginUser({
        email,
        password,
      });

      const loggedInUser = response.user;
      const jwtToken = response.token;

      if (!loggedInUser || !jwtToken) {
        throw new Error("Invalid login response from server.");
      }

      const publicUser = {
        id: String(loggedInUser.id || loggedInUser._id),
        name: loggedInUser.name,
        email: loggedInUser.email,
        phone: loggedInUser.phone || "",
        role: loggedInUser.role,
      };

      setUser(publicUser);
      setToken(jwtToken);

      return {
        success: true,
        user: publicUser,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  };

  // UPDATE PROFILE
  const updateUser = async (updatedFields = {}) => {
    if (!user || !token) {
      return {
        success: false,
        error: "You must be logged in to update your profile.",
      };
    }

    const nextName =
      typeof updatedFields.name === "string"
        ? updatedFields.name.trim()
        : user.name;

    const nextPhone =
      typeof updatedFields.phone === "string"
        ? updatedFields.phone.replace(/\D/g, "").slice(0, 10)
        : user.phone;

    if (!nextName) {
      return {
        success: false,
        error: "Full name cannot be empty.",
      };
    }

    if (!/^[6-9]\d{9}$/.test(nextPhone || "")) {
      return {
        success: false,
        error: "Enter a valid 10-digit mobile number starting with 6–9.",
      };
    }

    try {
      const response = await updateProfile(token, {
        name: nextName,
        phone: nextPhone,
      });

      const updatedBackendUser = response.data;

      const updatedUser = {
        ...user,
        id: String(updatedBackendUser._id || user.id),
        name: updatedBackendUser.name,
        email: updatedBackendUser.email,
        phone: updatedBackendUser.phone || "",
        role: updatedBackendUser.role,
      };

      setUser(updatedUser);

      return {
        success: true,
        user: updatedUser,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  };

  // LOGOUT
  const logout = () => {
    setUser(null);
    setToken(null);
  };

  const value = {
    user,
    token,
    isLoggedIn: Boolean(user && token),
    signup,
    login,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};

export default AuthContext;