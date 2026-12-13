const Product = require("../models/Product");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Cart = require("../models/Cart");

// Delivery fee configuration
const FREE_DELIVERY_THRESHOLD = 499;
const STANDARD_DELIVERY_FEE = 25;

// 1. Place a new order
const placeOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const userId = req.user.userId;

    const {
      deliveryAddress,
      paymentMethod = "COD",
      deliveryInstructions = "",
    } = req.body;

    // Validate delivery address
    if (!deliveryAddress) {
      return res.status(400).json({
        success: false,
        message: "Delivery address is required.",
      });
    }

    // Required delivery address fields
    const requiredFields = [
      "fullName",
      "phone",
      "addressLine",
      "city",
      "state",
      "pincode",
    ];

    // Check for missing or empty fields
    const missingFields = requiredFields.filter(
      (field) =>
        typeof deliveryAddress[field] !== "string" ||
        !deliveryAddress[field].trim()
    );

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required delivery address fields.",
        missingFields,
      });
    }

    // Validate payment method (COD only)
    if (paymentMethod !== "COD") {
      return res.status(400).json({
        success: false,
        message: "Only Cash on Delivery is available.",
      });
    }

    // Validate delivery instructions
    if (typeof deliveryInstructions !== "string") {
      return res.status(400).json({
        success: false,
        message: "Delivery instructions must be text.",
      });
    }

    let createdOrder;

    // Start MongoDB transaction
    await session.withTransaction(async () => {
      // Get customer's cart
      const cart = await Cart.findOne({ user: userId })
        .populate("products.product")
        .session(session);

      if (!cart || cart.products.length === 0) {
        const error = new Error("Your cart is empty.");
        error.status = 400;
        throw error;
      }

      const orderItems = [];
      let subtotal = 0;

      // Process every cart item
      for (const item of cart.products) {
        const product = item.product;

        // Debug cart product information
        console.log("CHECKING CART PRODUCT:", {
          productId: product?._id || item.product,
          productExists: !!product,
          productName: product?.name,
          isActive: product?.isActive,
          quantity: item.quantity,
          stock: product?.stock,
        });

        // Check product availability
        if (!product || !product.isActive) {
          const error = new Error(
            "One or more products are unavailable."
          );
          error.status = 400;
          throw error;
        }

        // Atomically check and reduce stock
        const stockUpdate = await Product.updateOne(
          {
            _id: product._id,
            isActive: true,
            stock: { $gte: item.quantity },
          },
          [
            {
              $set: {
                stock: {
                  $subtract: ["$stock", item.quantity],
                },
                isActive: {
                  $gt: [
                    { $subtract: ["$stock", item.quantity] },
                    0,
                  ],
                },
              },
            },
          ],
          {
            session,
            updatePipeline: true
          }
        );

        // Check whether stock was successfully reduced
        if (stockUpdate.modifiedCount === 0) {
          const error = new Error(
            `${product.name} does not have enough stock.`
          );
          error.status = 400;
          throw error;
        }

        // Calculate individual product total
        const itemTotal =
          product.sellingPrice * item.quantity;

        // Save product details as an order item
        orderItems.push({
          product: product._id,
          name: product.name,
          image: product.image,
          price: product.sellingPrice,
          quantity: item.quantity,
        });

        // Add item total to subtotal
        subtotal += itemTotal;
      }

      // Calculate delivery fee
      const deliveryFee =
        subtotal >= FREE_DELIVERY_THRESHOLD
          ? 0
          : STANDARD_DELIVERY_FEE;

      // Calculate final amount
      const totalAmount = subtotal + deliveryFee;

      // Create order inside transaction
      const orders = await Order.create(
        [
          {
            user: userId,
            items: orderItems,
            deliveryAddress,
            subtotal,
            deliveryFee,
            totalAmount,
            deliveryInstructions:
              deliveryInstructions.trim(),
            paymentMethod: "COD",
          },
        ],
        { session }
      );

      createdOrder = orders[0];

      // Clear cart inside transaction
      cart.products = [];
      await cart.save({ session });
    });

    // Transaction completed successfully
    res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      data: createdOrder,
    });

  } catch (error) {
    console.error("Place order error:", error);

    res.status(error.status || 500).json({
      success: false,
      message:
        error.message || "Failed to place order.",
    });

  } finally {
    await session.endSession();
  }
};

// 2. Get all orders of logged-in customer
const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.userId;

    const orders = await Order.find({ user: userId }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Get a particular order
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    // Find order belonging to logged-in customer
    const order = await Order.findOne({
      _id: id,
      user: userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. Cancel an order
const cancelOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    let cancelledOrder;

    await session.withTransaction(async () => {
      // Only PLACED orders can be cancelled
      const order = await Order.findOneAndUpdate(
        {
          _id: id,
          user: userId,
          orderStatus: "PLACED",
        },
        {
          $set: {
            orderStatus: "CANCELLED",
          },
        },
        {
          new: false,
          session,
        }
      );

      if (!order) {
        const existingOrder = await Order.findOne({
          _id: id,
          user: userId,
        }).session(session);

        if (!existingOrder) {
          const error = new Error("Order not found.");
          error.status = 404;
          throw error;
        }

        const error = new Error(
          existingOrder.orderStatus === "CANCELLED"
            ? "This order is already cancelled."
            : "This order can no longer be cancelled."
        );

        error.status = 400;
        throw error;
      }

      // Restore product stock and update availability
      for (const item of order.items) {
        await Product.updateOne(
          { _id: item.product },
          [
            {
              $set: {
                stock: {
                  $add: ["$stock", item.quantity],
                },
                isActive: {
                  $gt: [
                    { $add: ["$stock", item.quantity] },
                    0,
                  ],
                },
              },
            },
          ],
          {
            session,
            updatePipeline: true
          }
        );
      }

      // Get updated cancelled order
      cancelledOrder = await Order.findById(id).session(session);
    });

    res.status(200).json({
      success: true,
      message:
        "Order cancelled successfully. Product stock restored and availability updated.",
      data: cancelledOrder,
    });

  } catch (error) {
    console.error("Cancel order error:", error);

    res.status(error.status || 500).json({
      success: false,
      message:
        error.message || "Failed to cancel order.",
    });

  } finally {
    await session.endSession();
  }
};

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
};