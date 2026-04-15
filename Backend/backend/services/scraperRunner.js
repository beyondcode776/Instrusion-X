// services/scraperRunner.js
// Orchestrates all scrapers. Can be run manually or via cron.

const cron = require("node-cron");
const { scrapeNVD } = require("../scrapers/nvdScraper");
const logger = require("../config/logger");

// Run all scrapers in sequence
const runAllScrapers = async () => {
  logger.info("🔍 Starting vulnerability scrape run...");

  const results = {};

  // --- NVD Scraper ---
  try {
    results.nvd = await scrapeNVD(1); // Last 1 day of CVEs
  } catch (err) {
    logger.error(`NVD Scraper failed: ${err.message}`);
    results.nvd = { error: err.message };
  }

  // Add more scrapers here in future:
  // results.mitre = await scrapeMITRE();
  // results.vendor = await scrapeVendor();

  logger.info("✅ Scrape run complete:", JSON.stringify(results));
  return results;
};

// Schedule the scraper using cron
// Format: minute hour * * * (every X hours)
const startScheduler = () => {
  const hours = parseInt(process.env.SCRAPE_INTERVAL_HOURS) || 6;
  const cronExpression = `0 */${hours} * * *`; // e.g., "0 */6 * * *" = every 6 hours

  logger.info(`⏰ Scraper scheduled every ${hours} hours (cron: ${cronExpression})`);

  cron.schedule(cronExpression, async () => {
    logger.info("⏰ Cron triggered scrape run");
    await runAllScrapers();
  });
};

module.exports = { runAllScrapers, startScheduler };
