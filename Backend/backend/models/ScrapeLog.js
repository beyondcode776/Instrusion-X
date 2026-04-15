// models/ScrapeLog.js
// Tracks each scraping run for auditing and debugging

const mongoose = require("mongoose");

const ScrapeLogSchema = new mongoose.Schema(
  {
    source: { type: String, required: true },         // e.g., "NVD", "MITRE"
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ["RUNNING", "SUCCESS", "FAILED", "PARTIAL"],
      default: "RUNNING",
    },
    totalFetched: { type: Number, default: 0 },       // Total records from source
    newRecords: { type: Number, default: 0 },         // Actually inserted (no dupes)
    duplicatesSkipped: { type: Number, default: 0 },  // Duplicates found and skipped
    errorMessage: { type: String, default: null },
    durationMs: { type: Number, default: null },      // How long the scrape took
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model("ScrapeLog", ScrapeLogSchema);
