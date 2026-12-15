const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    console.log("MONGO_URI loaded:", Boolean(process.env.MONGO_URI));

    await mongoose.connect(process.env.MONGO_URI, {
      family: 4,
    });

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection error:", error.message);

    if (error.reason?.servers) {
      for (const [address, server] of error.reason.servers) {
        console.log("Server:", address);
        console.log("Server error:", server.error?.message || server.type);
      }
    }

    process.exit(1);
  }
};

module.exports = connectDB;