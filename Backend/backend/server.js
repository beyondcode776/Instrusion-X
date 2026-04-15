// server.js
// Entry point — sets up Express, connects MongoDB, starts cron scheduler

require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db");
const logger = require("./config/logger");
const { startScheduler } = require("./services/scraperRunner");

const vulnerabilityRoutes = require("./routes/vulnerabilities");
const scraperRoutes       = require("./routes/scraper");
const scanRoutes          = require("./routes/scan");


const app = express();

// =====================================================
//  MIDDLEWARE
// =====================================================
app.use(helmet());

// CORS — explicitly allow the React / Vite dev server origins
const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173,http://localhost:3000")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow requests with no origin (curl, Postman, server-to-server)
      if (!origin) return cb(null, true);
      if (allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error(`CORS: origin '${origin}' not allowed`));
    },
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "x-api-key"],
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));

// Rate limiting — prevent API abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15 minutes
  max: 200,                    // Max 200 requests per 15 min per IP
  message: { success: false, message: "Too many requests, slow down." },
});
app.use("/api", limiter);

// =====================================================
//  ROUTES
// =====================================================
app.use("/api/vulnerabilities", vulnerabilityRoutes);
app.use("/api/scraper", scraperRoutes);
app.use("/api/scan", scanRoutes);


// Health check
app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Vulnerability Monitor API is running",
    time: new Date().toISOString(),
    dbState: ["disconnected", "connected", "connecting", "disconnecting"][
      require("mongoose").connection.readyState
    ],
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.path} not found.` });
});

// Global error handler
app.use((err, req, res, next) => {
  logger.error(`Unhandled error: ${err.message}`);
  res.status(500).json({ success: false, message: "Internal server error." });
});

// =====================================================
//  START SERVER
// =====================================================
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // 1. Connect to MongoDB first
  await connectDB();

  // 2. Start Express server
  app.listen(PORT, () => {
    logger.info(`🚀 Server running at http://localhost:${PORT}`);
    logger.info(`📡 Health check: http://localhost:${PORT}/health`);
  });

  // 3. Start scheduled scraper
  startScheduler();
};

startServer();
