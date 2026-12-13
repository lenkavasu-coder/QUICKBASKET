const mongoose = require("mongoose");
const Product = require("../models/Product");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const createProduct = async (req, res) => {
  try {
    // Accept only approved product fields
    const {
      name,
      description,
      category,
      image,
      quantity,
      sellingPrice,
      originalPrice,
      discount,
      stock,
    } = req.body || {};

    // Create product using only approved fields
    const product = await Product.create({
      name,
      description,
      category,
      image,
      quantity,
      sellingPrice,
      originalPrice,
      discount,
      stock,
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });

  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Product creation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create product",
    });
  }
};

const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({
  createdAt: -1,
});

    return res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error.message,
    });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID format",
      });
    }

    const product = await Product.findOne({
  _id: id,
  isActive: true,
});

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
      error: error.message,
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID format",
      });
    }

    // Find existing product
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Only allow approved fields to be updated
    const allowedFields = [
      "name",
      "description",
      "category",
      "image",
      "quantity",
      "sellingPrice",
      "originalPrice",
      "discount",
      "stock",
      "isActive",
    ];

    // Update approved fields
    allowedFields.forEach((field) => {
      if (
        Object.prototype.hasOwnProperty.call(
          req.body || {},
          field
        )
      ) {
        product[field] = req.body[field];
      }
    });

    // Validate availability value
    if (
      req.body.isActive !== undefined &&
      typeof req.body.isActive !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "isActive must be a boolean value",
      });
    }

    // Automatically mark products unavailable when stock is zero
    if (Number(product.stock) <= 0) {
      product.isActive = false;
    } 
    // Respect the admin's explicit availability choice
    else if (
      Object.prototype.hasOwnProperty.call(
        req.body || {},
        "isActive"
      )
    ) {
      product.isActive = req.body.isActive;
    }
    // If stock is increased, make the product available
    else if (
      req.body.stock !== undefined &&
      Number(req.body.stock) > 0
    ) {
      product.isActive = true;
    }

    // Save changes in MongoDB
    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });

  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Product update error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID format",
      });
    }

    const deletedProduct = await Product.findByIdAndUpdate(
        id,
        { isActive: false },
        { new: true }
      );

    if (!deletedProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      data: deletedProduct,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
      error: error.message,
    });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};