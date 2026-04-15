// src/api/api.js
// Centralized API client for the vuln-monitor backend.
// Uses relative URLs so the Vite dev proxy forwards /api/* → http://localhost:5000
// No CORS issues, no hardcoded hostname in the browser bundle.

const BASE_URL = "";

/**
 * Generic fetch wrapper with error handling
 */
async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok || data.success === false) {
    throw new Error(data.message || `HTTP ${res.status}`);
  }
  return data;
}

// ─────────────────────────────────────────────
//  VULNERABILITIES
// ─────────────────────────────────────────────

/**
 * GET /api/vulnerabilities
 * Supports: page, limit, severity, source, search, vendor, patchAvailable, sortBy, order
 */
export async function getVulnerabilities(params = {}) {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""))
  ).toString();
  const { data, pagination } = await apiFetch(`/api/vulnerabilities${qs ? `?${qs}` : ""}`);
  return { data, pagination };
}

/**
 * GET /api/vulnerabilities/stats
 * Returns: { total, last7Days, bySeverity: [{ _id, count }] }
 */
export async function getVulnStats() {
  const { data } = await apiFetch("/api/vulnerabilities/stats");
  return data;
}

/**
 * GET /api/vulnerabilities/:cveId
 */
export async function getVulnerability(cveId) {
  const { data } = await apiFetch(`/api/vulnerabilities/${cveId}`);
  return data;
}

// ─────────────────────────────────────────────
//  HEALTH CHECK
// ─────────────────────────────────────────────

/**
 * GET /health
 * Returns: { success, message, time, dbState }
 */
export async function getHealth() {
  return fetch(`${BASE_URL}/health`).then((r) => r.json());
}

// ─────────────────────────────────────────────
//  SCRAPER TRIGGER (protected)
// ─────────────────────────────────────────────

/**
 * POST /api/scraper/run
 * Requires API_KEY in env
 */
export async function triggerScrape(apiKey) {
  return apiFetch("/api/scraper/run", {
    method: "POST",
    headers: { "x-api-key": apiKey },
  });
}
