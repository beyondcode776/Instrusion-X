// scrapers/nvdScraper.js
// Fetches vulnerabilities from NIST NVD (National Vulnerability Database)
// Uses the official NVD REST API v2 — no HTML scraping needed, very stable

const axios = require("axios");
const Vulnerability = require("../models/Vulnerability");
const ScrapeLog = require("../models/ScrapeLog");
const logger = require("../config/logger");

const NVD_API_BASE = "https://services.nvd.nist.gov/rest/json/cves/2.0";

// Map NVD severity string to our schema enum
// CVSS v2 uses "HIGH/MEDIUM/LOW", v3 adds "CRITICAL/NONE"
const mapSeverity = (baseSeverity) => {
  const map = { CRITICAL: "CRITICAL", HIGH: "HIGH", MEDIUM: "MEDIUM", LOW: "LOW", NONE: "NONE" };
  return map[baseSeverity?.toUpperCase()] || "UNKNOWN";
};

// Format date to NVD API v2 required format: "2024-01-01T00:00:00.000"
const formatNVDDate = (date) => {
  return date.toISOString().split(".")[0] + ".000";
};

// Parse one NVD CVE item into our Vulnerability schema shape
const parseNVDItem = (item) => {
  const cve = item.cve;

  // CVSS v3.1 → v3.0 → v2 fallback
  const v31 = cve.metrics?.cvssMetricV31?.[0];
  const v30 = cve.metrics?.cvssMetricV30?.[0];
  const v2  = cve.metrics?.cvssMetricV2?.[0];
  const metrics = v31 || v30 || v2;
  const cvssData = metrics?.cvssData;

  // CVSS v2 stores severity at metrics level, not cvssData level
  const rawSeverity = cvssData?.baseSeverity || metrics?.baseSeverity || null;

  const description = cve.descriptions?.find((d) => d.lang === "en")?.value || "";

  const affectedProducts = (cve.configurations || [])
    .flatMap((cfg) => cfg.nodes || [])
    .flatMap((node) => node.cpeMatch || [])
    .slice(0, 10) // Limit to 10 products
    .map((cpe) => {
      const parts = cpe.criteria?.split(":") || [];
      return {
        vendor: parts[3] || "unknown",
        product: parts[4] || "unknown",
        version: parts[5] || "*",
      };
    });

  // Extract references/patches
  const references = cve.references || [];
  const patchRef = references.find((r) => r.tags?.includes("Patch") || r.tags?.includes("Vendor Advisory"));

  return {
    cveId: cve.id,
    title: `${cve.id} - ${description.substring(0, 80)}`,
    description,
    severity: mapSeverity(rawSeverity),
    cvssScore: cvssData?.baseScore || null,
    cvssVector: cvssData?.vectorString || null,
    affectedProducts,
    mitigations: patchRef
      ? [{ step: "Apply vendor patch", detail: patchRef.url }]
      : [{ step: "Monitor vendor advisories for patches." }],
    patchAvailable: !!patchRef,
    patchUrl: patchRef?.url || null,
    source: "NVD",
    sourceUrl: `https://nvd.nist.gov/vuln/detail/${cve.id}`,
    publishedDate: cve.published ? new Date(cve.published) : null,
    lastModifiedDate: cve.lastModified ? new Date(cve.lastModified) : null,
    tags: [mapSeverity(rawSeverity).toLowerCase(), "nvd"],
  };
};

// Main scraper function — fetches last N days of CVEs
const scrapeNVD = async (daysBack = 1) => {
  const log = await ScrapeLog.create({ source: "NVD", status: "RUNNING" });
  const startTime = Date.now();

  try {
    // Build date range for query
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);

    const params = {
      pubStartDate: formatNVDDate(startDate),
      pubEndDate: formatNVDDate(endDate),
      resultsPerPage: parseInt(process.env.MAX_VULNS_PER_SCRAPE) || 100,
      startIndex: 0,
    };

    logger.info(`[NVD Scraper] Fetching CVEs from ${params.pubStartDate} to ${params.pubEndDate}`);

    const response = await axios.get(NVD_API_BASE, {
      params,
      timeout: 30000,
      headers: { "User-Agent": "VulnMonitor/1.0 (Security Research Tool)" },
    });

    const items = response.data?.vulnerabilities || [];
    logger.info(`[NVD Scraper] Fetched ${items.length} items from NVD`);

    let newRecords = 0;
    let duplicatesSkipped = 0;

    // Process each CVE
    for (const item of items) {
      try {
        const parsed = parseNVDItem(item);

        // upsert = update if exists, insert if not (handles duplicates)
        const result = await Vulnerability.updateOne(
          { cveId: parsed.cveId },
          { $setOnInsert: parsed },   // Only set fields on INSERT (not update)
          { upsert: true }
        );

        if (result.upsertedCount > 0) {
          newRecords++;
        } else {
          duplicatesSkipped++;
        }
      } catch (itemError) {
        logger.warn(`[NVD Scraper] Skipped item: ${itemError.message}`);
      }
    }

    // Update the scrape log
    const duration = Date.now() - startTime;
    await ScrapeLog.updateOne(
      { _id: log._id },
      {
        status: "SUCCESS",
        completedAt: new Date(),
        totalFetched: items.length,
        newRecords,
        duplicatesSkipped,
        durationMs: duration,
      }
    );

    logger.info(`[NVD Scraper] ✅ Done — New: ${newRecords}, Dupes skipped: ${duplicatesSkipped}, Time: ${duration}ms`);
    return { newRecords, duplicatesSkipped, totalFetched: items.length };

  } catch (error) {
    await ScrapeLog.updateOne(
      { _id: log._id },
      { status: "FAILED", completedAt: new Date(), errorMessage: error.message, durationMs: Date.now() - startTime }
    );
    logger.error(`[NVD Scraper] ❌ Failed: ${error.message}`);
    throw error;
  }
};

module.exports = { scrapeNVD };
