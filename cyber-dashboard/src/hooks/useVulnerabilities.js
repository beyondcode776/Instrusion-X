// src/hooks/useVulnerabilities.js
// Custom React hooks for fetching vulnerability data from the backend.
// All hooks return { data, loading, error } so components stay clean.

import { useState, useEffect, useCallback } from "react";
import { getVulnerabilities, getVulnStats } from "../api/api";

// ─────────────────────────────────────────────
//  useVulnStats
//  Fetches aggregate severity stats once on mount.
//  Returns: { stats: { total, last7Days, bySeverity }, loading, error }
// ─────────────────────────────────────────────
export function useVulnStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getVulnStats();
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { stats, loading, error, refetch: fetch };
}

// ─────────────────────────────────────────────
//  useVulnerabilities
//  Fetches a paginated list with optional params.
//  Params: { page, limit, severity, sortBy, order, search, ... }
//  Returns: { vulns, pagination, loading, error }
// ─────────────────────────────────────────────
export function useVulnerabilities(params = {}) {
  const [vulns, setVulns] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Stable key from params to trigger re-fetch
  const paramKey = JSON.stringify(params);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, pagination: pg } = await getVulnerabilities(params);
      setVulns(data);
      setPagination(pg);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramKey]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { vulns, pagination, loading, error, refetch: fetch };
}

// ─────────────────────────────────────────────
//  Helpers to map backend model → UI display
// ─────────────────────────────────────────────

/** Maps severity string to display color (green theme) */
export function severityColor(severity) {
  const map = {
    CRITICAL: "#dc2626",   // keep red for critical — universal danger signal
    HIGH:     "#ea580c",
    MEDIUM:   "#d97706",
    LOW:      "#00c853",
    NONE:     "#6b7280",
    UNKNOWN:  "#9ca3af",
  };
  return map[severity?.toUpperCase()] ?? "#9ca3af";
}

/** Maps severity to short log type label */
export function severityToLogType(severity) {
  const map = {
    CRITICAL: "CRIT",
    HIGH:     "HIGH",
    MEDIUM:   "WARN",
    LOW:      "INFO",
    NONE:     "INFO",
    UNKNOWN:  "INFO",
  };
  return map[severity?.toUpperCase()] ?? "INFO";
}

/** Maps severity to log class (for typeColor lookup in Monitoring) */
export function severityToLogClass(severity) {
  const map = {
    CRITICAL: "crit",
    HIGH:     "crit",
    MEDIUM:   "warn",
    LOW:      "info",
    NONE:     "info",
    UNKNOWN:  "info",
  };
  return map[severity?.toUpperCase()] ?? "info";
}

/** Safely gets a CVE display ID from the document (handles both cveId and cve_id fields) */
export function getCveId(vuln) {
  return vuln?.cveId || vuln?.cve_id || "UNKNOWN";
}

/** Truncates text to a max length */
export function truncate(str, max = 80) {
  if (!str) return "No description available.";
  return str.length > max ? str.slice(0, max) + "…" : str;
}
