import { useState, useEffect, useRef } from "react";

// Risk level display config
const RISK_CONFIG = {
  CRITICAL: { color: "#dc2626", bg: "rgba(220,38,38,0.08)", label: "CRITICAL RISK" },
  HIGH:     { color: "#ea580c", bg: "rgba(234,88,12,0.08)",  label: "HIGH RISK" },
  MEDIUM:   { color: "#d97706", bg: "rgba(217,119,6,0.08)",  label: "MEDIUM RISK" },
  LOW:      { color: "#00c853", bg: "rgba(0,200,83,0.08)",   label: "LOW RISK" },
};

const SEV_COLOR = {
  PASS:   "#00c853",
  LOW:    "#d97706",
  MEDIUM: "#ea580c",
  HIGH:   "#dc2626",
};

export default function URLScannerModal({ isOpen, onClose, onScanResult }) {
  const [url, setUrl] = useState("");
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const inputRef = useRef(null);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setResult(null);
      setError(null);
      setProgress(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Fake progress bar during scan
  useEffect(() => {
    if (!scanning) return;
    setProgress(0);
    const targets = [15, 35, 55, 70, 85, 95];
    let i = 0;
    const iv = setInterval(() => {
      if (i < targets.length) setProgress(targets[i++]);
      else clearInterval(iv);
    }, 400);
    return () => clearInterval(iv);
  }, [scanning]);

  const handleScan = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    setScanning(true);
    setResult(null);
    setError(null);

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const json = await res.json();

      if (!json.success) throw new Error(json.message);

      setProgress(100);
      setTimeout(() => {
        setResult(json.data);
        setScanning(false);
        // Notify parent so Monitoring section can show this scan
        if (onScanResult) onScanResult(json.data);
      }, 300);
    } catch (err) {
      setScanning(false);
      setError(err.message || "Scan failed. Check the URL and try again.");
    }
  };

  if (!isOpen) return null;

  const risk = result ? RISK_CONFIG[result.riskLevel] ?? RISK_CONFIG.LOW : null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[2000] bg-[#1a1a2e]/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="fixed z-[2001] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[560px] mx-4"
        style={{ cursor: "none" }}
      >
        <div className="bg-white border border-[rgba(0,200,83,0.4)] shadow-[0_0_40px_rgba(0,200,83,0.15)] overflow-hidden"
          style={{ clipPath: "polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px)" }}>

          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(0,200,83,0.2)] bg-[#f8faf8]">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-[#00c853]"
                style={{ boxShadow: "0 0 8px #00c853", animation: "blinkDot 1.5s ease-in-out infinite" }} />
              <span className="font-orbitron font-bold text-[0.9rem] tracking-[0.1em] text-[#1a1a2e] uppercase">
                URL Vulnerability Scanner
              </span>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center border border-[rgba(0,200,83,0.3)] text-[#1a1a2e]/50 hover:text-[#dc2626] hover:border-[#dc2626] transition-colors font-mono text-[0.9rem]"
              style={{ cursor: "none" }}
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="p-6">

            {/* URL Input Form */}
            <form onSubmit={handleScan} className="flex gap-2 mb-4">
              <div className="flex-1 relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[0.7rem] text-[rgba(0,200,83,0.6)] font-bold select-none">
                  https://
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="example.com"
                  disabled={scanning}
                  className="w-full pl-[72px] pr-4 py-3 border border-[rgba(0,200,83,0.3)] bg-[#f8faf8] font-mono text-[0.82rem] text-[#1a1a2e] outline-none focus:border-[#00c853] focus:shadow-[0_0_0_3px_rgba(0,200,83,0.1)] transition-all disabled:opacity-60 rounded-sm placeholder:text-[#1a1a2e]/30"
                  style={{ cursor: "none" }}
                />
              </div>
              <button
                type="submit"
                disabled={scanning || !url.trim()}
                className="px-5 py-3 bg-[#00c853] font-orbitron text-[0.72rem] font-bold tracking-[0.1em] text-white disabled:opacity-50 hover:bg-[#009624] transition-colors flex-shrink-0"
                style={{
                  cursor: "none",
                  clipPath: "polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)",
                }}
              >
                {scanning ? "SCANNING..." : "SCAN"}
              </button>
            </form>

            {/* Progress bar */}
            {scanning && (
              <div className="mb-4">
                <div className="flex justify-between mb-1">
                  <span className="font-mono text-[0.62rem] text-[rgba(0,200,83,0.7)] font-bold animate-pulse">
                    Analyzing security headers...
                  </span>
                  <span className="font-mono text-[0.62rem] text-[#1a1a2e]/40">{progress}%</span>
                </div>
                <div className="h-[4px] bg-[#1a1a2e]/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#00c853] rounded-full transition-all duration-500"
                    style={{ width: `${progress}%`, boxShadow: "0 0 8px rgba(0,200,83,0.5)" }}
                  />
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="p-4 border border-[rgba(220,38,38,0.3)] bg-[rgba(220,38,38,0.05)] rounded-sm mb-2">
                <p className="font-mono text-[0.75rem] text-[#dc2626] font-bold">⚠ {error}</p>
              </div>
            )}

            {/* Results */}
            {result && (
              <div className="space-y-4">
                {/* Risk Summary */}
                <div
                  className="flex items-center justify-between p-4 border rounded-sm"
                  style={{ borderColor: risk.color + "40", background: risk.bg }}
                >
                  <div>
                    <p className="font-orbitron font-bold text-[1rem] tracking-[0.06em]"
                      style={{ color: risk.color }}>
                      {risk.label}
                    </p>
                    <p className="font-mono text-[0.68rem] text-[#1a1a2e]/60 mt-1">
                      {result.domain} · {result.isHttps ? "HTTPS ✓" : "⚠ HTTP (insecure)"} · {result.responseTime}ms
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-orbitron text-[2.2rem] font-black" style={{ color: risk.color }}>
                      {result.riskScore}
                    </span>
                    <span className="font-mono text-[0.6rem] text-[#1a1a2e]/40 block">RISK SCORE</span>
                  </div>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-[1px] bg-[rgba(0,200,83,0.15)] border border-[rgba(0,200,83,0.2)]">
                  {[
                    ["Checks Run", result.summary.total],
                    ["Passed", result.summary.passed],
                    ["Failed", result.summary.failed],
                  ].map(([l, v]) => (
                    <div key={l} className="bg-white py-3 text-center">
                      <span className="font-orbitron text-[1.2rem] font-bold text-[#00c853] block">{v}</span>
                      <span className="font-mono text-[0.58rem] text-[#1a1a2e]/50 font-bold uppercase">{l}</span>
                    </div>
                  ))}
                </div>

                {/* Findings list */}
                <div className="max-h-[220px] overflow-y-auto space-y-2 pr-1"
                  style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(0,200,83,0.3) transparent" }}>
                  {result.findings.map((f) => (
                    <div
                      key={f.name}
                      className="flex items-start gap-3 p-3 border border-[rgba(0,200,83,0.1)] bg-[#fafafa] hover:border-[rgba(0,200,83,0.3)] transition-colors rounded-sm"
                    >
                      <span
                        className="flex-shrink-0 font-mono text-[0.58rem] font-bold px-2 py-0.5 rounded-sm mt-[2px]"
                        style={{
                          color: SEV_COLOR[f.severity] ?? "#9ca3af",
                          border: `1px solid ${SEV_COLOR[f.severity] ?? "#9ca3af"}40`,
                          background: `${SEV_COLOR[f.severity] ?? "#9ca3af"}10`,
                        }}
                      >
                        {f.severity === "PASS" ? "✓ PASS" : `✗ ${f.severity}`}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-mono text-[0.72rem] font-bold text-[#1a1a2e] mb-0.5">{f.name}</p>
                        <p className="font-rajdhani text-[0.78rem] text-[#1a1a2e]/55 leading-tight">{f.desc}</p>
                        {f.value && (
                          <p className="font-mono text-[0.6rem] text-[rgba(0,200,83,0.7)] mt-1 truncate">{f.value}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <p className="font-mono text-[0.58rem] text-[#1a1a2e]/30 text-center">
                  Results added to Monitoring dashboard · Scanned at {new Date(result.scannedAt).toLocaleTimeString()}
                </p>
              </div>
            )}

            {/* Placeholder when no result yet */}
            {!result && !scanning && !error && (
              <p className="font-mono text-[0.7rem] text-[#1a1a2e]/35 text-center py-3">
                Enter a domain or full URL above to run a security header scan.
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
