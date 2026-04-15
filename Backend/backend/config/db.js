// config/db.js
// Handles MongoDB connection with retry logic and logging

const mongoose = require("mongoose");
const logger = require("./logger");

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    logger.error("MONGO_URI is not defined in .env file");
    process.exit(1);
  }

  const options = {
    // ---- Connection Pool ----
    maxPoolSize: 10,          // Max simultaneous connections
    minPoolSize: 2,           // Keep at least 2 alive
    serverSelectionTimeoutMS: 5000,  // Fail fast if MongoDB unreachable
    socketTimeoutMS: 45000,          // Close sockets after 45s of inactivity
    // ---- Heartbeat ----
    heartbeatFrequencyMS: 10000,     // Check connection every 10s
  };

  try {
    const conn = await mongoose.connect(uri, options);

    logger.info(`✅ MongoDB Connected: ${conn.connection.host}`);
    logger.info(`📦 Database: ${conn.connection.name}`);

    // --- Connection Events ---
    mongoose.connection.on("disconnected", () => {
      logger.warn("⚠️  MongoDB disconnected. Attempting reconnect...");
    });

    mongoose.connection.on("reconnected", () => {
      logger.info("🔄 MongoDB reconnected successfully.");
    });

    mongoose.connection.on("error", (err) => {
      logger.error(`MongoDB error: ${err.message}`);
    });

  } catch (error) {
    logger.error(`❌ MongoDB Connection Failed: ${error.message}`);
    // Retry after 5 seconds
    logger.info("Retrying in 5 seconds...");
    setTimeout(connectDB, 5000);
  }
};

module.exports = connectDB;
