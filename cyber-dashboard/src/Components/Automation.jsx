import { useEffect, useRef, useState } from "react";

const STEPS = [
  {
    num: "01",
    title: "Detect",
    desc: "AI-powered sensors continuously monitor all endpoints, network traffic, and cloud workloads. Anomalous behavior triggers in under 3ms.",
    icon: (
      <svg viewBox="0 0 40 40" fill="none" width="36" height="36">
        <circle cx="20" cy="20" r="16" stroke="#00c853" strokeWidth="1.2" fill="rgba(0,200,83,0.04)" />
        <circle cx="20" cy="20" r="8" stroke="rgba(0,200,83,0.4)" strokeWidth="0.8" fill="none" />
        <circle cx="20" cy="20" r="3" fill="#00c853" />
        <line x1="20" y1="4" x2="20" y2="12" stroke="rgba(0,200,83,0.4)" strokeWidth="0.8" />
        <line x1="20" y1="28" x2="20" y2="36" stroke="rgba(0,200,83,0.4)" strokeWidth="0.8" />
        <line x1="4" y1="20" x2="12" y2="20" stroke="rgba(0,200,83,0.4)" strokeWidth="0.8" />
        <line x1="28" y1="20" x2="36" y2="20" stroke="rgba(0,200,83,0.4)" strokeWidth="0.8" />
      </svg>
    ),
  },
  {
    num: "02",
    title: "Analyze",
    desc: "Behavioral ML models correlate telemetry across 200+ threat feeds, mapping MITRE ATT&CK tactics and identifying the attack kill-chain stage.",
    icon: (
      <svg viewBox="0 0 40 40" fill="none" width="36" height="36">
        <rect x="4" y="8" width="32" height="24" rx="2" stroke="#00c853" strokeWidth="1.2" fill="rgba(0,200,83,0.04)" />
        <path d="M4 14h32" stroke="rgba(0,200,83,0.25)" strokeWidth="0.8" />
        <path d="M10 20h6M10 24h10M10 28h8" stroke="rgba(0,200,83,0.35)" strokeWidth="1" strokeLinecap="round" />
        <circle cx="30" cy="24" r="5" stroke="#00c853" strokeWidth="1" fill="rgba(0,200,83,0.08)" />
        <path d="M28 24l2 2 3-4" stroke="#00c853" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    num: "03",
    title: "Contain",
    desc: "Automated SOAR playbooks isolate compromised assets, revoke sessions, and deploy micro-segmentation rules — all without human intervention.",
    icon: (
      <svg viewBox="0 0 40 40" fill="none" width="36" height="36">
        <path d="M20 4L6 12v12c0 8 6 11 14 12 8-1 14-4 14-12V12L20 4z"
          stroke="#00c853" strokeWidth="1.2" fill="rgba(0,200,83,0.04)" />
        <path d="M15 20l3 3 7-7" stroke="#00c853" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    num: "04",
    title: "Remediate",
    desc: "Threat-specific remediation deployed across all affected systems. Post-incident reports generated with full forensic timeline and compliance evidence.",
    icon: (
      <svg viewBox="0 0 40 40" fill="none" width="36" height="36">
        <circle cx="20" cy="20" r="16" stroke="#00c853" strokeWidth="1.2" fill="rgba(0,200,83,0.04)" />
        <path d="M12 20l6 6 10-12" stroke="#00c853" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

const PLAYBOOKS = [
  { name: "Ransomware Lockdown",    triggers: "File encryption detected",     time: "< 2s" },
  { name: "Credential Compromise",  triggers: "Impossible travel alert",      time: "< 5s" },
  { name: "DDoS Mitigation",        triggers: "Traffic spike > 10x baseline", time: "< 1s" },
  { name: "Data Exfil Prevention",  triggers: "Anomalous outbound transfer",  time: "< 3s" },
];

export default function Automation() {
  const sectionRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const els = sectionRef.current?.querySelectorAll(".fade-up");
    const obs = new IntersectionObserver(
      (e) => e.forEach((x) => x.isIntersecting && x.target.classList.add("visible")),
      { threshold: 0.1 }
    );
    els?.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  // Auto-cycle through steps
  useEffect(() => {
    const iv = setInterval(() => {
      setActiveStep((s) => (s + 1) % STEPS.length);
    }, 3000);
    return () => clearInterval(iv);
  }, []);

  return (
    <section id="automation" ref={sectionRef} className="py-24 px-[5vw]" style={{ background: "#ffffff" }}>

      <div className="fade-up mb-14">
        <p className="sec-label">// automated defense</p>
        <h2 className="font-orbitron font-bold tracking-[0.06em] uppercase leading-tight text-[#1a1a2e]"
          style={{ fontSize: "clamp(2rem,4.5vw,3.2rem)" }}>
          Autonomous <span className="text-[#00c853]">Response</span> Pipeline
        </h2>
      </div>

      {/* ── STEPS TIMELINE ── */}
      <div className="fade-up grid gap-4 mb-16" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        {STEPS.map((step, i) => (
          <button
            key={step.num}
            onClick={() => setActiveStep(i)}
            className={`relative p-6 border text-left transition-all duration-300 overflow-hidden group rounded-sm ${
              activeStep === i
                ? "bg-[rgba(0,200,83,0.06)] border-[rgba(0,200,83,0.5)] shadow-md"
                : "bg-white border-[rgba(0,200,83,0.15)] hover:border-[rgba(0,200,83,0.35)] shadow-sm"
            }`}
            style={{ cursor: "none" }}
          >
            {/* Step number */}
            <span className="font-orbitron text-[2.5rem] font-black text-[rgba(0,200,83,0.1)] absolute top-2 right-3 leading-none">
              {step.num}
            </span>

            {/* Animated top bar for active step */}
            {activeStep === i && (
              <div className="absolute top-0 left-0 h-[3px] bg-[#00c853]"
                style={{
                  animation: "barLoad 3s linear",
                  width: "100%",
                }} />
            )}

            {/* Icon */}
            <div className="mb-4" style={{ filter: activeStep === i ? "drop-shadow(0 0 4px rgba(0,200,83,0.3))" : "" }}>
              {step.icon}
            </div>

            {/* Title */}
            <h3 className={`font-orbitron text-[1rem] font-bold tracking-[0.1em] uppercase mb-3 transition-colors ${
              activeStep === i ? "text-[#00c853]" : "text-[#1a1a2e]"
            }`}>
              {step.title}
            </h3>

            {/* Description */}
            <p className={`font-rajdhani text-[0.92rem] leading-[1.7] font-medium transition-colors ${
              activeStep === i ? "text-[#1a1a2e]/80" : "text-[#1a1a2e]/50"
            }`}>
              {step.desc}
            </p>

            {/* Connector line */}
            {i < STEPS.length - 1 && (
              <div className="absolute top-1/2 -right-2 w-4 h-[2px] bg-[rgba(0,200,83,0.2)] hidden lg:block" />
            )}
          </button>
        ))}
      </div>

      {/* ── PLAYBOOKS TABLE ── */}
      <div className="fade-up bg-white border border-[rgba(0,200,83,0.2)] overflow-hidden shadow-sm rounded-sm">
        <div className="flex items-center justify-between p-5 border-b border-[rgba(0,200,83,0.15)] bg-[#fdfefe]">
          <span className="font-orbitron font-bold text-[0.85rem] tracking-[0.1em] text-[#1a1a2e]/70 uppercase">
            Active Playbooks
          </span>
          <span className="flex items-center gap-2 px-3 py-1 bg-[rgba(0,200,83,0.1)] rounded-full border border-[rgba(0,200,83,0.2)]">
            <span className="w-2 h-2 rounded-full bg-[#00c853]"
              style={{ boxShadow: "0 0 6px #00c853", animation: "blinkDot 1.5s ease-in-out infinite" }} />
            <span className="font-mono font-bold text-[0.68rem] text-[#009624]">ARMED</span>
          </span>
        </div>

        {/* Header row */}
        <div className="grid px-5 py-4 border-b border-[rgba(0,200,83,0.1)] bg-[rgba(0,200,83,0.03)]"
          style={{ gridTemplateColumns: "2fr 2fr 1fr" }}>
          <span className="font-mono font-bold text-[0.7rem] text-[rgba(0,200,83,0.8)] tracking-[0.15em] uppercase">Playbook</span>
          <span className="font-mono font-bold text-[0.7rem] text-[rgba(0,200,83,0.8)] tracking-[0.15em] uppercase">Trigger Condition</span>
          <span className="font-mono font-bold text-[0.7rem] text-[rgba(0,200,83,0.8)] tracking-[0.15em] uppercase text-right">Response Time</span>
        </div>

        {/* Data rows */}
        {PLAYBOOKS.map((pb) => (
          <div key={pb.name}
            className="grid px-5 py-4 border-b border-[rgba(0,200,83,0.05)] hover:bg-[rgba(0,200,83,0.02)] transition-colors"
            style={{ gridTemplateColumns: "2fr 2fr 1fr" }}>
            <span className="font-orbitron font-bold text-[0.8rem] text-[#1a1a2e] tracking-[0.05em]">{pb.name}</span>
            <span className="font-mono text-[0.75rem] text-[#1a1a2e]/70 font-semibold">{pb.triggers}</span>
            <span className="font-mono text-[0.75rem] text-[#00c853] text-right font-bold">{pb.time}</span>
          </div>
        ))}
      </div>
    </section>
  );
}