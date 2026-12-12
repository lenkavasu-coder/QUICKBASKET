const mongoose = require("mongoose");
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

// 1. Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({
      role: "customer",
    });

    const totalProducts = await Product.countDocuments();

    const totalOrders = await Order.countDocuments();

    const deliveredOrders = await Order.countDocuments({
      orderStatus: "DELIVERED",
    });

    const totalRevenue = await Order.aggregate([
      {
        $match: {
          orderStatus: "DELIVERED",
          paymentStatus: "PAID",
        },
      },
      {
        $group: {
          _id: null,
          revenue: {
            $sum: "$totalAmount",
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalProducts,
        totalOrders,
        deliveredOrders,
        totalRevenue: totalRevenue[0]?.revenue || 0,
      },
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Get all registered customers
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({
      role: "customer",
    }).select("-password");

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all products for admin (including unavailable products)
const getAllAdminProducts = async (req, res) => {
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
      message: "Failed to fetch admin products.",
      error: error.message,
    });
  }
};

// 3. Get all orders
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });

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

// 4. Update order status
const updateOrderStatus = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;
    const { orderStatus } = req.body;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const allowedStatuses = [
      "PLACED",
      "CONFIRMED",
      "PACKED",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "CANCELLED",
    ];

    // Validate requested order status
    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    let updatedOrder;

    await session.withTransaction(async () => {

      // Handle admin cancellation separately
      if (orderStatus === "CANCELLED") {

        // Atomically change eligible order status to CANCELLED
        const order = await Order.findOneAndUpdate(
          {
            _id: id,
            orderStatus: {
              $in: ["PLACED", "CONFIRMED", "PACKED"],
            },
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
          const existingOrder = await Order.findById(id).session(session);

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
            { session }
          );
        }

      } else {

        // Handle normal status updates
        const order = await Order.findById(id).session(session);

        if (!order) {
          const error = new Error("Order not found.");
          error.status = 404;
          throw error;
        }

        console.log("ADMIN ORDER DEBUG:", {
          orderId: order._id,
          subtotal: order.subtotal,
          deliveryFee: order.deliveryFee,
          totalAmount: order.totalAmount,
          orderStatus: order.orderStatus,
        });

        // Define allowed status transitions
        const allowedTransitions = {
          PLACED: ["CONFIRMED"],
          CONFIRMED: ["PACKED"],
          PACKED: ["OUT_FOR_DELIVERY"],
          OUT_FOR_DELIVERY: ["DELIVERED"],
          DELIVERED: [],
          CANCELLED: [],
        };

        // Validate status transition
        if (
          !allowedTransitions[order.orderStatus].includes(orderStatus)
        ) {
          const error = new Error(
            `Cannot change order status from ${order.orderStatus} to ${orderStatus}.`
          );

          error.status = 400;
          throw error;
        }

        // Fix missing subtotal in older orders
        if (typeof order.subtotal !== "number") {
          const calculatedSubtotal = order.items.reduce(
            (total, item) => {
              return total + item.price * item.quantity;
            },
            0
          );

          order.subtotal = calculatedSubtotal;
        }

        // Update order status
        // Update order status
        order.orderStatus = orderStatus;

        // Automatically mark COD payment as PAID upon delivery
        if (
          orderStatus === "DELIVERED" &&
          order.paymentMethod === "COD"
        ) {
          order.paymentStatus = "PAID";
        }

        await order.save({ session });
              }

      // Fetch updated order
      updatedOrder = await Order.findById(id).session(session);
    });

    res.status(200).json({
      success: true,
      message:
        orderStatus === "CANCELLED"
          ? "Order cancelled and product stock restored successfully."
          : "Order status updated successfully.",
      data: updatedOrder,
    });

  } catch (error) {
    console.error("Admin order update error:", error);

    res.status(error.status || 500).json({
      success: false,
      message: error.message || "Failed to update order status.",
    });

  } finally {
    await session.endSession();
  }
};

// 5. Activate or deactivate a customer account
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    // Validate customer ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    // Validate account status
    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid account status.",
      });
    }

    // Find only customer accounts
    const user = await User.findOne({
      _id: id,
      role: "customer",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    // Update account status
    user.isActive = isActive;

    await user.save();

    res.status(200).json({
      success: true,
      message: isActive
        ? "Customer account activated successfully."
        : "Customer account deactivated successfully.",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
      },
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Export all controller functions
module.exports = {
  getDashboardStats,
  getAllUsers,
  getAllAdminProducts,
  getAllOrders,
  updateOrderStatus,
  updateUserStatus,
};