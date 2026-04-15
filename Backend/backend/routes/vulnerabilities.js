// routes/vulnerabilities.js
// All CRUD + search routes for vulnerability data

const express = require("express");
const router = express.Router();
const Vulnerability = require("../models/Vulnerability");
const { apiKeyAuth } = require("../middleware/auth");
const logger = require("../config/logger");

// =====================================================
//  GET /api/vulnerabilities
//  List vulnerabilities with filters, pagination, sort
// =====================================================
router.get("/", async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      severity,
      source,
      search,
      vendor,
      patchAvailable,
      sortBy = "publishedDate",
      order = "desc",
    } = req.query;

    const filter = {};

    // --- Filters ---
    if (severity) filter.severity = severity.toUpperCase();
    if (source) filter.source = source.toUpperCase();
    if (vendor) filter["affectedProducts.vendor"] = new RegExp(vendor, "i");
    if (patchAvailable !== undefined) filter.patchAvailable = patchAvailable === "true";

    // Full-text search across both CVE ID fields, title, description
    if (search) {
      filter.$or = [
        { cveId: new RegExp(search, "i") },
        { cve_id: new RegExp(search, "i") },
        { title: new RegExp(search, "i") },
        { description: new RegExp(search, "i") },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOrder = order === "asc" ? 1 : -1;

    const [vulns, total] = await Promise.all([
      Vulnerability.find(filter)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Vulnerability.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: vulns,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    logger.error(`GET /vulnerabilities error: ${err.message}`);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

// =====================================================
//  GET /api/vulnerabilities/stats
//  Aggregated stats by severity
// =====================================================
router.get("/stats", async (req, res) => {
  try {
    const [bySeverity, total, recentCount] = await Promise.all([
      Vulnerability.getStats(),
      Vulnerability.countDocuments(),
      Vulnerability.countDocuments({
        publishedDate: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      }),
    ]);

    res.json({
      success: true,
      data: {
        total,
        last7Days: recentCount,
        bySeverity,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// =====================================================
//  GET /api/vulnerabilities/:cveId
//  Get a single vulnerability by CVE ID
// =====================================================
router.get("/:cveId", async (req, res) => {
  try {
    const vuln = await Vulnerability.findByCveId(req.params.cveId);
    if (!vuln) return res.status(404).json({ success: false, message: "CVE not found." });
    res.json({ success: true, data: vuln });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// =====================================================
//  POST /api/vulnerabilities
//  Manually add a vulnerability (protected)
// =====================================================
router.post("/", apiKeyAuth, async (req, res) => {
  try {
    const vuln = await Vulnerability.create(req.body);
    logger.info(`New vulnerability added manually: ${vuln.cveId}`);
    res.status(201).json({ success: true, data: vuln });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: "CVE ID already exists." });
    }
    res.status(400).json({ success: false, message: err.message });
  }
});

// =====================================================
//  PATCH /api/vulnerabilities/:cveId
//  Update a vulnerability (protected)
// =====================================================
router.patch("/:cveId", apiKeyAuth, async (req, res) => {
  try {
    const id = req.params.cveId.toUpperCase();
    const vuln = await Vulnerability.findOneAndUpdate(
      { $or: [{ cveId: id }, { cve_id: id }] },
      req.body,
      { new: true, runValidators: true }
    );
    if (!vuln) return res.status(404).json({ success: false, message: "CVE not found." });
    res.json({ success: true, data: vuln });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// =====================================================
//  DELETE /api/vulnerabilities/:cveId
//  Delete a vulnerability (protected)
// =====================================================
router.delete("/:cveId", apiKeyAuth, async (req, res) => {
  try {
    const id = req.params.cveId.toUpperCase();
    const result = await Vulnerability.findOneAndDelete({ $or: [{ cveId: id }, { cve_id: id }] });
    if (!result) return res.status(404).json({ success: false, message: "CVE not found." });
    res.json({ success: true, message: `${req.params.cveId} deleted.` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
