import { useEffect, useRef, useState } from "react";
import { useVulnStats } from "../hooks/useVulnerabilities";

export default function Contact() {
  const sectionRef = useRef(null);
  const [form, setForm] = useState({ name: "", email: "", service: "", message: "" });
  const [sent, setSent] = useState(false);

  // ── Live stats from MongoDB ──
  const { stats, loading: statsLoading } = useVulnStats();

  useEffect(() => {
    const els = sectionRef.current?.querySelectorAll(".fade-up");
    const obs = new IntersectionObserver(
      (e) => e.forEach((x) => x.isIntersecting && x.target.classList.add("visible")),
      { threshold: 0.1 }
    );
    els?.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  const DETAILS = [
    {
      icon: (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" width="18" height="18">
          <path d="M3 5h14l-7 8-7-8z"/><line x1="3" y1="5" x2="3" y2="15"/><line x1="17" y1="5" x2="17" y2="15"/>
          <line x1="3" y1="15" x2="17" y2="15"/>
        </svg>
      ),
      label: "ops@intruderx.io",
    },
    {
      icon: (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" width="18" height="18">
          <path d="M3 4h14v12H3z"/><path d="M3 4l7 8 7-8"/>
        </svg>
      ),
      label: "+1 (800) 000-CBRX",
    },
    {
      icon: (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" width="18" height="18">
          <circle cx="10" cy="10" r="7"/><line x1="10" y1="3" x2="10" y2="10"/><line x1="10" y1="10" x2="14" y2="13"/>
        </svg>
      ),
      label: "24/7 SOC Response",
    },
  ];

  return (
    <section id="contact" ref={sectionRef}
      className="py-24 px-[5vw]"
      style={{ background: "#f8faf8" }}>

      <div className="fade-up mb-14">
        <p className="sec-label">// get in touch</p>
        <h2 className="font-orbitron font-bold tracking-[0.06em] uppercase leading-tight text-[#1a1a2e]"
          style={{ fontSize: "clamp(2rem,4.5vw,3.2rem)" }}>
          Deploy <span className="text-[#00c853]">INTRUDER-X</span> Today
        </h2>
      </div>

      <div className="grid gap-16" style={{ gridTemplateColumns: "1fr 1.2fr" }}>

        {/* ── LEFT INFO ── */}
        <div className="fade-up">
          <p className="font-rajdhani text-[#1a1a2e]/70 font-medium leading-[1.8] mb-8"
            style={{ fontSize: "1.1rem" }}>
            Ready to fortify your security posture? Our team of certified analysts will have your environment monitored within 48 hours of deployment.
          </p>

          {DETAILS.map((d) => (
            <div key={d.label} className="flex items-center gap-4 mb-5">
              <span className="w-9 h-9 flex-shrink-0 border border-[rgba(0,200,83,0.3)] flex items-center justify-center text-[#00c853] bg-[rgba(0,200,83,0.05)] rounded-sm">
                {d.icon}
              </span>
              <span className="font-mono text-[0.82rem] text-[#1a1a2e]/80 font-semibold">{d.label}</span>
            </div>
          ))}

          {/* Mini stat block — LIVE from MongoDB */}
          <div className="mt-10 grid grid-cols-2 gap-[1px] bg-[rgba(0,200,83,0.2)] border border-[rgba(0,200,83,0.2)] shadow-sm">
            {((() => {
              const sev = (k) => stats?.bySeverity?.find((s) => s._id === k)?.count ?? 0;
              return [
                [stats?.total?.toLocaleString() ?? "—", "CVEs Monitored"],
                [sev("CRITICAL").toLocaleString() || "—", "Critical Threats"],
                [stats?.last7Days?.toLocaleString() ?? "—", "Last 7 Days"],
                [sev("HIGH").toLocaleString() || "—", "High Severity"],
              ];
            })()).map(([v, l]) => (
              <div key={l} className="bg-white py-5 px-4 text-center">
                <span className={`font-orbitron text-[1.55rem] font-bold block ${
                  statsLoading ? "text-[#1a1a2e]/20 animate-pulse" : "text-[#00c853]"
                }`}>{v}</span>
                <span className="font-mono text-[0.6rem] text-[#1a1a2e]/50 tracking-[0.1em] mt-1 block font-bold">{l}</span>
              </div>
            ))}
          </div>
          {/* Connection indicator */}
          <div className="mt-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full"
              style={{
                backgroundColor: statsLoading ? "#d97706" : "#00c853",
                boxShadow: statsLoading ? "0 0 5px #d97706" : "0 0 5px #00c853",
                animation: "blinkDot 1.5s ease-in-out infinite",
              }} />
            <span className="font-mono text-[0.6rem] font-bold tracking-[0.18em]"
              style={{ color: statsLoading ? "#d97706" : "#00c853" }}>
              {statsLoading ? "CONNECTING TO MONGODB..." : "STATS LIVE FROM DATABASE"}
            </span>
          </div>
        </div>

        {/* ── FORM ── */}
        <div className="fade-up">
          {sent ? (
            <div className="flex flex-col items-center justify-center h-full py-16 text-center border border-[rgba(0,200,83,0.3)] bg-[rgba(0,200,83,0.05)] rounded-sm">
              <div className="w-16 h-16 border-2 border-[#00c853] rounded-full flex items-center justify-center text-[#00c853] text-2xl mb-5 shadow-[0_0_15px_rgba(0,200,83,0.2)]">
                ✓
              </div>
              <h3 className="font-orbitron text-[1.1rem] font-bold tracking-[0.1em] uppercase mb-3 text-[#1a1a2e]">
                Message Received
              </h3>
              <p className="font-mono text-[0.7rem] text-[#1a1a2e]/60 max-w-xs font-semibold">
                Our team will contact you within 4 hours. Meanwhile, explore our documentation.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[0.65rem] text-[rgba(0,200,83,0.8)] tracking-[0.15em] mb-2 font-bold">OPERATOR NAME</label>
                  <input type="text" value={form.name} onChange={set("name")}
                    placeholder="John Cipher" className="cyber-input rounded-sm" required />
                </div>
                <div>
                  <label className="block font-mono text-[0.65rem] text-[rgba(0,200,83,0.8)] tracking-[0.15em] mb-2 font-bold">EMAIL ADDRESS</label>
                  <input type="email" value={form.email} onChange={set("email")}
                    placeholder="you@org.com" className="cyber-input rounded-sm" required />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[0.65rem] text-[rgba(0,200,83,0.8)] tracking-[0.15em] mb-2 font-bold">SERVICE INTEREST</label>
                <select value={form.service} onChange={set("service")} className="cyber-input rounded-sm text-[#1a1a2e]">
                  <option value="">Select service…</option>
                  <option>Threat Detection & Response</option>
                  <option>SIEM & Log Management</option>
                  <option>SOAR Automation</option>
                  <option>Vulnerability Management</option>
                  <option>Enterprise Package</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[0.65rem] text-[rgba(0,200,83,0.8)] tracking-[0.15em] mb-2 font-bold">MISSION BRIEF</label>
                <textarea value={form.message} onChange={set("message")}
                  placeholder="Describe your security environment and challenges…"
                  className="cyber-input rounded-sm" rows="5" />
              </div>

              <button
                type="submit"
                className="clip-skew mt-2 py-4 font-orbitron text-[0.82rem] font-bold tracking-[0.15em] uppercase text-white bg-[#00c853] border-none transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,200,83,0.4)]"
                style={{ cursor: "none" }}
              >
                Initiate Contact →
              </button>

              <p className="font-mono text-[0.62rem] text-[#1a1a2e]/40 text-center tracking-[0.08em] font-semibold mt-2">
                End-to-end encrypted. Your data never leaves secure infrastructure.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}