// routes/scan.js
// URL Vulnerability Scanner — checks security headers & basic risks server-side
// POST /api/scan  { url: "https://example.com" }

const express = require("express");
const router = express.Router();

const SECURITY_HEADERS = [
  {
    header: "strict-transport-security",
    name: "HSTS",
    severity: "HIGH",
    desc: "Forces HTTPS connections. Missing exposes users to downgrade attacks.",
  },
  {
    header: "content-security-policy",
    name: "CSP",
    severity: "HIGH",
    desc: "Prevents XSS and data injection attacks by controlling resource loading.",
  },
  {
    header: "x-frame-options",
    name: "X-Frame-Options",
    severity: "MEDIUM",
    desc: "Prevents clickjacking by controlling iframe embedding.",
  },
  {
    header: "x-content-type-options",
    name: "X-Content-Type-Options",
    severity: "MEDIUM",
    desc: "Prevents MIME-type sniffing attacks.",
  },
  {
    header: "referrer-policy",
    name: "Referrer-Policy",
    severity: "LOW",
    desc: "Controls how much referrer information is sent with requests.",
  },
  {
    header: "permissions-policy",
    name: "Permissions-Policy",
    severity: "LOW",
    desc: "Controls browser features (camera, geolocation, etc.) that can be used.",
  },
  {
    header: "x-xss-protection",
    name: "X-XSS-Protection",
    severity: "MEDIUM",
    desc: "Legacy XSS filter — still expected on many targets.",
  },
];

router.post("/", async (req, res) => {
  const { url } = req.body;

  if (!url || typeof url !== "string") {
    return res.status(400).json({ success: false, message: "URL is required." });
  }

  // Normalise
  let targetUrl = url.trim();
  if (!/^https?:\/\//i.test(targetUrl)) {
    targetUrl = "https://" + targetUrl;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(targetUrl);
  } catch {
    return res.status(400).json({ success: false, message: "Invalid URL format." });
  }

  const startTime = Date.now();

  try {
    // Use node-fetch or built-in fetch (Node 18+)
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(parsedUrl.href, {
      method: "HEAD",
      signal: controller.signal,
      redirect: "follow",
      headers: { "User-Agent": "IntruderX-SecurityScanner/1.0" },
    }).catch(() =>
      // Fallback to GET if HEAD fails
      fetch(parsedUrl.href, {
        method: "GET",
        signal: controller.signal,
        redirect: "follow",
        headers: { "User-Agent": "IntruderX-SecurityScanner/1.0" },
      })
    );

    clearTimeout(timeout);
    const responseTime = Date.now() - startTime;

    const headers = Object.fromEntries(response.headers.entries());

    // ── Check each security header ──
    const findings = SECURITY_HEADERS.map((h) => {
      const present = h.header in headers;
      return {
        name: h.name,
        header: h.header,
        severity: present ? "PASS" : h.severity,
        status: present ? "present" : "missing",
        value: headers[h.header] || null,
        desc: h.desc,
      };
    });

    // ── HTTPS check ──
    const isHttps = parsedUrl.protocol === "https:";

    // ── Server info leak check ──
    const serverHeader = headers["server"] || headers["x-powered-by"] || null;
    if (serverHeader) {
      findings.push({
        name: "Server Info Leak",
        header: "server / x-powered-by",
        severity: "MEDIUM",
        status: "present",
        value: serverHeader,
        desc: "Server header reveals software version — aids attackers in fingerprinting.",
      });
    }

    // ── Risk score ──
    const weights = { HIGH: 30, MEDIUM: 15, LOW: 5 };
    const missing = findings.filter((f) => f.status === "missing");
    const riskScore = Math.min(
      missing.reduce((acc, f) => acc + (weights[f.severity] || 0), 0),
      100
    );

    const riskLevel =
      riskScore >= 60 ? "CRITICAL" :
      riskScore >= 40 ? "HIGH" :
      riskScore >= 20 ? "MEDIUM" : "LOW";

    return res.json({
      success: true,
      data: {
        url: parsedUrl.href,
        domain: parsedUrl.hostname,
        isHttps,
        statusCode: response.status,
        responseTime,
        riskScore,
        riskLevel,
        findings,
        summary: {
          total: findings.length,
          passed: findings.filter((f) => f.status === "present").length,
          failed: findings.filter((f) => f.status === "missing").length,
        },
        scannedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    if (err.name === "AbortError") {
      return res.status(408).json({ success: false, message: "Request timed out. The target may be unreachable." });
    }
    return res.status(502).json({ success: false, message: `Could not reach target: ${err.message}` });
  }
});

module.exports = router;
