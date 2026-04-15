import { useEffect, useRef } from "react";

const FEATURES = [
  {
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10">
        <circle cx="24" cy="24" r="20" stroke="#00c853" strokeWidth="1.2" fill="rgba(0,200,83,0.04)" />
        <circle cx="24" cy="24" r="12" stroke="rgba(0,200,83,0.4)" strokeWidth="0.8" fill="none" />
        <path d="M24 4V44M4 24H44" stroke="rgba(0,200,83,0.15)" strokeWidth="0.5" />
        <circle cx="24" cy="24" r="3" fill="#00c853" />
        <circle cx="24" cy="12" r="2" fill="#00c853" opacity="0.6" />
        <circle cx="36" cy="24" r="2" fill="#00c853" opacity="0.6" />
        <line x1="24" y1="24" x2="24" y2="12" stroke="#00c853" strokeWidth="0.8" opacity="0.4" />
        <line x1="24" y1="24" x2="36" y2="24" stroke="#00c853" strokeWidth="0.8" opacity="0.4" />
      </svg>
    ),
    title: "Real-Time Monitoring",
    desc: "24/7 continuous surveillance across all endpoints, networks, and cloud infrastructure with sub-3ms detection latency.",
  },
  {
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10">
        <rect x="6" y="10" width="36" height="28" rx="2" stroke="#00c853" strokeWidth="1.2" fill="rgba(0,200,83,0.04)" />
        <path d="M6 18h36" stroke="rgba(0,200,83,0.3)" strokeWidth="0.8" />
        <circle cx="12" cy="14" r="1.5" fill="#00c853" opacity="0.6" />
        <circle cx="18" cy="14" r="1.5" fill="#33d375" opacity="0.4" />
        <circle cx="24" cy="14" r="1.5" fill="#009624" opacity="0.3" />
        <path d="M14 26l5 5 10-12" stroke="#00c853" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "Automated Response",
    desc: "AI-driven incident response that neutralizes threats in milliseconds, reducing MTTR by up to 94% compared to manual intervention.",
  },
  {
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10">
        <path d="M24 4L4 14v14c0 10 9 14 20 16 11-2 20-6 20-16V14L24 4z"
          stroke="#00c853" strokeWidth="1.2" fill="rgba(0,200,83,0.04)" />
        <path d="M24 10L10 17v10c0 7 6 10 14 12 8-2 14-5 14-12V17L24 10z"
          stroke="rgba(0,200,83,0.3)" strokeWidth="0.8" fill="none" />
        <path d="M18 24l4 4 8-8" stroke="#00c853" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "Threat Intelligence",
    desc: "Aggregated feeds from 200+ global sources, enriched with ML-powered IOC correlation and zero-day vulnerability tracking.",
  },
  {
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10">
        <rect x="4" y="22" width="8" height="18" rx="1" fill="rgba(0,200,83,0.15)" stroke="#00c853" strokeWidth="0.8" />
        <rect x="15" y="16" width="8" height="24" rx="1" fill="rgba(0,200,83,0.2)" stroke="#00c853" strokeWidth="0.8" />
        <rect x="26" y="10" width="8" height="30" rx="1" fill="rgba(0,200,83,0.3)" stroke="#00c853" strokeWidth="0.8" />
        <rect x="37" y="6" width="8" height="34" rx="1" fill="rgba(0,200,83,0.4)" stroke="#00c853" strokeWidth="0.8" />
        <path d="M8 22L19 16L30 10L41 6" stroke="#00c853" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      </svg>
    ),
    title: "Advanced Analytics",
    desc: "Deep behavioral analysis powered by neural networks, detecting anomalous patterns across petabytes of telemetry data.",
  },
  {
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10">
        <circle cx="12" cy="12" r="6" stroke="#00c853" strokeWidth="1" fill="rgba(0,200,83,0.04)" />
        <circle cx="36" cy="12" r="6" stroke="#00c853" strokeWidth="1" fill="rgba(0,200,83,0.04)" />
        <circle cx="12" cy="36" r="6" stroke="#00c853" strokeWidth="1" fill="rgba(0,200,83,0.04)" />
        <circle cx="36" cy="36" r="6" stroke="#00c853" strokeWidth="1" fill="rgba(0,200,83,0.04)" />
        <circle cx="24" cy="24" r="4" fill="#00c853" opacity="0.7" />
        <line x1="12" y1="12" x2="24" y2="24" stroke="#00c853" strokeWidth="0.8" opacity="0.4" />
        <line x1="36" y1="12" x2="24" y2="24" stroke="#00c853" strokeWidth="0.8" opacity="0.4" />
        <line x1="12" y1="36" x2="24" y2="24" stroke="#00c853" strokeWidth="0.8" opacity="0.4" />
        <line x1="36" y1="36" x2="24" y2="24" stroke="#00c853" strokeWidth="0.8" opacity="0.4" />
      </svg>
    ),
    title: "Network Mapping",
    desc: "Automated asset discovery and real-time topology mapping with lateral movement detection across the entire network fabric.",
  },
  {
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10">
        <rect x="8" y="8" width="32" height="32" rx="3" stroke="#00c853" strokeWidth="1.2" fill="rgba(0,200,83,0.04)" />
        <path d="M8 16h32M16 8v32" stroke="rgba(0,200,83,0.2)" strokeWidth="0.8" />
        <text x="24" y="32" textAnchor="middle" fill="#00c853" fontSize="16" fontFamily="'Share Tech Mono', monospace"
          fontWeight="bold">§</text>
      </svg>
    ),
    title: "Compliance Engine",
    desc: "Automated SOC 2, ISO 27001, HIPAA, and NIST framework compliance auditing with continuous policy drift detection.",
  },
];

export default function Features() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const els = sectionRef.current?.querySelectorAll(".fade-up");
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => e.isIntersecting && e.target.classList.add("visible")),
      { threshold: 0.1 }
    );
    els?.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <section
      id="features"
      ref={sectionRef}
      className="py-24 px-[5vw]"
      style={{ background: "#f8faf8" }}
    >
      {/* Section header */}
      <div className="fade-up mb-16 text-center">
        <p className="sec-label justify-center">// capabilities</p>
        <h2
          className="font-orbitron font-bold tracking-[0.06em] uppercase leading-tight text-[#1a1a2e]"
          style={{ fontSize: "clamp(2rem,4.5vw,3.2rem)" }}
        >
          Core <span className="text-[#00c853]">Features</span>
        </h2>
        <p className="font-rajdhani text-[#1a1a2e]/60 tracking-[0.12em] text-[0.95rem] mt-3 max-w-xl mx-auto">
          Enterprise-grade security orchestration designed for the modern threat landscape
        </p>
      </div>

      {/* Feature grid */}
      <div
        className="grid gap-[1px] bg-[rgba(0,200,83,0.1)] max-w-6xl mx-auto"
        style={{ gridTemplateColumns: "repeat(3, 1fr)" }}
      >
        {FEATURES.map((f, i) => (
          <div
            key={f.title}
            className="fade-up group relative bg-white p-8 transition-all duration-500 hover:bg-[rgba(0,200,83,0.03)] overflow-hidden"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            {/* Corner accents */}
            <div className="absolute top-0 left-0 w-5 h-5 border-t border-l border-[rgba(0,200,83,0.2)] group-hover:border-[rgba(0,200,83,0.6)] transition-colors duration-500" />
            <div className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-[rgba(0,200,83,0.2)] group-hover:border-[rgba(0,200,83,0.6)] transition-colors duration-500" />

            {/* Hover scanner line */}
            <div
              className="absolute top-0 left-[-60%] w-[50%] h-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{
                background: "linear-gradient(90deg, transparent, #00c853, transparent)",
                animation: "navScan 3s linear infinite",
              }}
            />

            {/* Index number */}
            <span className="absolute top-4 right-4 font-mono text-[0.6rem] text-[rgba(0,200,83,0.3)] tracking-[0.2em]">
              0{i + 1}
            </span>

            {/* Icon */}
            <div
              className="mb-5 transition-transform duration-500 group-hover:scale-110"
              style={{
                filter: "drop-shadow(0 0 6px rgba(0,200,83,0.3))",
              }}
            >
              {f.icon}
            </div>

            {/* Title */}
            <h3 className="font-orbitron text-[0.9rem] font-bold tracking-[0.1em] uppercase text-[#1a1a2e] mb-3 group-hover:text-[#00c853] transition-colors duration-300">
              {f.title}
            </h3>

            {/* Description */}
            <p className="font-rajdhani text-[0.88rem] text-[#1a1a2e]/60 leading-[1.7] tracking-[0.02em] group-hover:text-[#1a1a2e]/80 transition-colors duration-300">
              {f.desc}
            </p>

            {/* Bottom accent line */}
            <div className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#00c853] group-hover:w-full transition-all duration-700"
              style={{ boxShadow: "0 0 10px #00c853" }} />
          </div>
        ))}
      </div>

      {/* Bottom stat line */}
      <div className="fade-up flex items-center justify-center gap-8 mt-12">
        {[
          "200+ Threat Feeds",
          "Zero-Day Detection",
          "SOC 2 Compliant",
          "99.99% Uptime",
        ].map((s, i) => (
          <div key={s} className="flex items-center gap-3">
            {i > 0 && (
              <span className="w-[1px] h-4 bg-[rgba(0,200,83,0.3)]" />
            )}
            <span className="font-mono text-[0.65rem] text-[#1a1a2e]/50 tracking-[0.15em] uppercase">
              {s}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
