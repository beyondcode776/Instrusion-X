// routes/scraper.js
// Routes to manually trigger scraper runs and view scrape logs

const express = require("express");
const router = express.Router();
const ScrapeLog = require("../models/ScrapeLog");
const { runAllScrapers } = require("../services/scraperRunner");
const { apiKeyAuth } = require("../middleware/auth");

// POST /api/scraper/run — trigger a scrape run NOW (protected)
router.post("/run", apiKeyAuth, async (req, res) => {
  try {
    res.json({ success: true, message: "Scrape started in background." });
    // Run in background, don't await
    runAllScrapers().catch((err) => console.error("Background scrape error:", err));
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/scraper/logs — view recent scrape run history
router.get("/logs", async (req, res) => {
  try {
    const logs = await ScrapeLog.find().sort({ createdAt: -1 }).limit(50).lean();
    res.json({ success: true, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
