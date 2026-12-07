const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // Customer's full name
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },

    // Customer's email address
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Hashed password will be stored here
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
    },

    // Customer's phone number
    phone: {
      type: String,
      trim: true,
    },

    // Customer's saved delivery addresses
    addresses: [
      {
        fullName: {
          type: String,
          trim: true,
        },

        phone: {
          type: String,
          trim: true,
        },

        addressLine: {
          type: String,
          trim: true,
        },

        city: {
          type: String,
          trim: true,
        },

        state: {
          type: String,
          trim: true,
        },

        pincode: {
          type: String,
          trim: true,
        },

        addressType: {
          type: String,
          enum: ["Home", "Work", "Other"],
          default: "Home",
        },

        isDefault: {
          type: Boolean,
          default: false,
        },
      },
    ],

    // Determines whether the user is a customer or admin
    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },

    // Account status
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

module.exports = User;