import { useState, useEffect, useRef } from "react";
import {
  useVulnerabilities,
  useVulnStats,
  severityToLogType,
  severityToLogClass,
  getCveId,
  truncate,
} from "../hooks/useVulnerabilities";

// ── Fallback data shown when API is offline ──
const INITIAL_LOGS = [
  { time: "14:22:01", type: "CRIT", cls: "crit", msg: "Brute-force login: 847 attempts — IP 92.168.1.14" },
  { time: "14:21:58", type: "WARN", cls: "warn", msg: "Unusual outbound traffic detected on port 4444" },
  { time: "14:21:44", type: "INFO", cls: "info", msg: "Firewall rule updated — CVE-2024-1219 patched" },
  { time: "14:21:31", type: "CRIT", cls: "crit", msg: "SQL injection payload blocked — endpoint /api/users" },
  { time: "14:21:17", type: "WARN", cls: "warn", msg: "Certificate expiry in 3 days — api.company.com" },
  { time: "14:20:59", type: "INFO", cls: "info", msg: "Threat intel feed updated — 1,247 new IOCs" },
];

function now() {
  return new Date().toLocaleTimeString("en-GB", { hour12: false });
}

// ── Skeleton row for loading state ──
function SkeletonRow() {
  return (
    <div className="flex gap-2 items-start animate-pulse">
      <span className="h-4 w-16 bg-[#1a1a2e]/10 rounded" />
      <span className="h-4 w-10 bg-[rgba(0,200,83,0.15)] rounded" />
      <span className="h-4 flex-1 bg-[#1a1a2e]/10 rounded" />
    </div>
  );
}

export default function Monitoring({ scanResult }) {

  const sectionRef = useRef(null);

  // ── Live data from MongoDB ──
  const { vulns, loading: vulnsLoading, error: vulnsError } = useVulnerabilities({
    limit: 8,
    sortBy: "scrapedAt",
    order: "desc",
  });
  const { stats, loading: statsLoading } = useVulnStats();

  // ── Build log entries from live vulns ──
  const [logs, setLogs] = useState(INITIAL_LOGS);

  useEffect(() => {
    if (!vulnsLoading && !vulnsError && vulns.length > 0) {
      const liveLogs = vulns.map((v) => ({
        time: v.scrapedAt
          ? new Date(v.scrapedAt).toLocaleTimeString("en-GB", { hour12: false })
          : now(),
        type: severityToLogType(v.severity),
        cls: severityToLogClass(v.severity),
        msg: `${getCveId(v)} — ${truncate(v.title || v.description, 70)}`,
      }));
      setLogs(liveLogs);
    }
  }, [vulns, vulnsLoading, vulnsError]);

  // ── Build stat boxes from live stats ──
  const STATS = (() => {
    if (statsLoading || !stats) {
      return [
        { val: "—", lbl: "Total CVEs" },
        { val: "—", lbl: "Last 7 Days" },
        { val: "—", lbl: "Critical" },
        { val: "—", lbl: "High" },
      ];
    }
    const sev = (key) => stats.bySeverity?.find((s) => s._id === key)?.count ?? 0;
    return [
      { val: stats.total?.toLocaleString() ?? "0", lbl: "Total CVEs" },
      { val: stats.last7Days?.toLocaleString() ?? "0", lbl: "Last 7 Days" },
      { val: sev("CRITICAL").toLocaleString(), lbl: "Critical" },
      { val: sev("HIGH").toLocaleString(), lbl: "High" },
    ];
  })();

  // ── Prepend URL scan result when one arrives ──
  useEffect(() => {
    if (!scanResult) return;
    const cls = scanResult.riskLevel === "CRITICAL" ? "crit"
      : scanResult.riskLevel === "HIGH" ? "crit"
      : scanResult.riskLevel === "MEDIUM" ? "warn" : "info";
    const type = scanResult.riskLevel === "CRITICAL" ? "CRIT"
      : scanResult.riskLevel === "HIGH" ? "HIGH"
      : scanResult.riskLevel === "MEDIUM" ? "WARN" : "INFO";
    const newEntry = {
      time: new Date().toLocaleTimeString("en-GB", { hour12: false }),
      type,
      cls,
      msg: `URL SCAN: ${scanResult.domain} — Risk ${scanResult.riskScore}/100 (${scanResult.riskLevel}) · ${scanResult.summary.failed} headers missing`,
    };
    setLogs((prev) => [newEntry, ...prev.slice(0, 7)]);
  }, [scanResult]);


  useEffect(() => {
    const els = sectionRef.current?.querySelectorAll(".fade-up");
    const obs = new IntersectionObserver(
      (e) => e.forEach((x) => x.isIntersecting && x.target.classList.add("visible")),
      { threshold: 0.1 }
    );
    els?.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const typeColor = { crit: "#00c853", warn: "#ff7700", info: "#0066ff" };
  const typeBorder = {
    crit: "rgba(0,200,83,0.4)",
    warn: "rgba(255,119,0,0.4)",
    info: "rgba(0,102,255,0.3)",
  };

  return (
    <section
      id="monitoring"
      ref={sectionRef}
      className="py-24 px-[5vw]"
      style={{ background: "#ffffff" }}
    >
      <div className="fade-up mb-14">
        <p className="sec-label">// live dashboard</p>
        <h2
          className="font-orbitron font-bold tracking-[0.06em] uppercase leading-tight text-[#1a1a2e]"
          style={{ fontSize: "clamp(2rem,4.5vw,3.2rem)" }}
        >
          Real-Time <span className="text-[#00c853]">Command</span> Center
        </h2>
        {/* Live connection indicator */}
        <div className="flex items-center gap-2 mt-2">
          <span
            className="w-2 h-2 rounded-full"
            style={{
              backgroundColor: vulnsError ? "#ea580c" : "#00c853",
              boxShadow: `0 0 6px ${vulnsError ? "#ea580c" : "#00c853"}`,
              animation: "blinkDot 1.5s ease-in-out infinite",
            }}
          />
          <span
            className="font-mono text-[0.65rem] font-bold tracking-[0.2em]"
            style={{ color: vulnsError ? "#ea580c" : "#00c853" }}
          >
            {vulnsError
              ? "API OFFLINE — SHOWING CACHED DATA"
              : statsLoading
              ? "CONNECTING TO MONGODB..."
              : "LIVE — CONNECTED TO MONGODB"}
          </span>
        </div>
      </div>

      <div className="grid gap-6" style={{ gridTemplateColumns: "1fr 1fr" }}>

        {/* ── SEVERITY BREAKDOWN (from MongoDB stats) ── */}
        <div className="fade-up relative bg-[#fdfefe] border border-[rgba(0,200,83,0.2)] p-6 shadow-sm">
          <div className="absolute top-[-1px] left-6 font-mono text-[0.6rem] text-[#00c853] bg-[#fdfefe] px-2 tracking-[0.2em] font-bold">
            SEVERITY BREAKDOWN
          </div>
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-[rgba(0,200,83,0.15)]">
            <span className="font-orbitron text-[0.82rem] text-[#1a1a2e]/60 tracking-[0.1em] font-semibold">
              Attack Vectors — Live
            </span>
            <span
              className="w-2 h-2 rounded-full bg-[#00c853]"
              style={{ boxShadow: "0 0 8px #00c853", animation: "blinkDot 1.5s ease-in-out infinite" }}
            />
          </div>

          {statsLoading ? (
            <div className="flex flex-col gap-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <span className="h-3 w-[120px] bg-[#1a1a2e]/10 rounded flex-shrink-0" />
                  <div className="flex-1 h-[6px] bg-[#1a1a2e]/5 rounded-full" />
                  <span className="h-3 w-8 bg-[rgba(0,200,83,0.15)] rounded" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {(stats?.bySeverity ?? []).map((t, i) => {
                const maxCount = Math.max(
                  ...(stats?.bySeverity?.map((s) => s.count) ?? [1]),
                  1
                );
                const pct = Math.round((t.count / maxCount) * 100);
                const colors = {
                  CRITICAL: "#dc2626",
                  HIGH: "#ea580c",
                  MEDIUM: "#d97706",
                  LOW: "#00c853",
                  NONE: "#6b7280",
                  UNKNOWN: "#9ca3af",
                };
                const color = colors[t._id] ?? "#9ca3af";
                return (
                  <div key={t._id} className="flex items-center gap-3">
                    <span className="font-mono text-[0.7rem] text-[#1a1a2e]/70 w-[120px] flex-shrink-0 font-semibold capitalize">
                      {t._id}
                    </span>
                    <div className="flex-1 h-[6px] bg-[#1a1a2e]/5 relative overflow-hidden rounded-full border border-[#1a1a2e]/5">
                      <div
                        className="h-full threat-bar-fill rounded-full"
                        style={{
                          width: `${pct}%`,
                          background: color,
                          boxShadow: `0 0 8px ${color}80`,
                          animationDelay: `${i * 150}ms`,
                        }}
                      />
                    </div>
                    <span
                      className="font-mono text-[0.7rem] font-bold w-8 text-right"
                      style={{ color }}
                    >
                      {t.count}
                    </span>
                  </div>
                );
              })}
              {(!stats?.bySeverity || stats.bySeverity.length === 0) && (
                <p className="font-mono text-[0.7rem] text-[#1a1a2e]/40 text-center py-4">
                  No severity data yet. Run a scrape first.
                </p>
              )}
            </div>
          )}
        </div>

        {/* ── LIVE CVE EVENT LOG ── */}
        <div className="fade-up relative bg-[#fdfefe] border border-[rgba(0,200,83,0.2)] p-6 shadow-sm">
          <div className="absolute top-[-1px] left-6 font-mono text-[0.6rem] text-[#00c853] bg-[#fdfefe] px-2 tracking-[0.2em] font-bold">
            EVENT LOG
          </div>
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-[rgba(0,200,83,0.15)]">
            <span className="font-orbitron text-[0.82rem] text-[#1a1a2e]/60 tracking-[0.1em] font-semibold">
              {vulnsError ? "Recent CVEs (cached)" : "Recent CVEs from MongoDB"}
            </span>
            <span className="font-mono text-[0.7rem] text-[rgba(0,200,83,0.8)] font-bold">
              {stats ? `${(stats.total ?? 0).toLocaleString()} total` : "—"}
            </span>
          </div>
          <div className="flex flex-col gap-2 max-h-[210px] overflow-hidden relative">
            <div
              className="absolute bottom-0 left-0 right-0 h-10 pointer-events-none z-10"
              style={{ background: "linear-gradient(transparent,#fdfefe)" }}
            />
            {vulnsLoading
              ? [...Array(5)].map((_, i) => <SkeletonRow key={i} />)
              : logs.map((log, i) => (
                <div key={i} className="log-entry flex gap-2 items-start">
                  <span className="font-mono text-[0.65rem] text-[#1a1a2e]/40 flex-shrink-0 mt-[2px]">
                    {log.time}
                  </span>
                  <span
                    className="flex-shrink-0 font-mono text-[0.6rem] px-[5px] py-[1px] font-bold rounded-sm"
                    style={{
                      color: typeColor[log.cls],
                      border: `1px solid ${typeBorder[log.cls]}`,
                      backgroundColor: `${typeColor[log.cls]}15`,
                    }}
                  >
                    {log.type}
                  </span>
                  <span className="font-mono text-[0.7rem] text-[#1a1a2e]/70 leading-[1.4] font-medium">
                    {log.msg}
                  </span>
                </div>
              ))}
          </div>
        </div>

        {/* ── STAT BOXES (from MongoDB) ── */}
        <div
          className="fade-up col-span-2 grid gap-[1px] bg-[rgba(0,200,83,0.15)] border border-[rgba(0,200,83,0.2)] shadow-sm"
          style={{ gridTemplateColumns: "repeat(4,1fr)" }}
        >
          {STATS.map((s) => (
            <div key={s.lbl} className="bg-[#fdfefe] py-6 px-4 text-center">
              <span
                className={`font-orbitron text-[2rem] font-bold block ${
                  statsLoading
                    ? "text-[#1a1a2e]/20 animate-pulse"
                    : "text-[#00c853]"
                }`}
                style={{ textShadow: statsLoading ? "none" : "0 0 10px rgba(0,200,83,0.2)" }}
              >
                {s.val}
              </span>
              <span className="font-mono text-[0.65rem] text-[#1a1a2e]/50 tracking-[0.15em] mt-1 block font-bold">
                {s.lbl}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}