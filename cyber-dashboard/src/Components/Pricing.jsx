import { useEffect, useRef } from "react";

const PLANS = [
  {
    plan: "Sentinel",
    price: "499",
    period: "per month",
    features: [
      "Up to 500 endpoints",
      "Real-time threat detection",
      "SIEM log management (50GB/day)",
      "Email & Slack alerting",
      "Standard response playbooks",
      "8×5 analyst support",
    ],
    locked: ["Advanced APT hunting", "Custom SOAR workflows", "Dedicated SOC team"],
    featured: false,
  },
  {
    plan: "Apex",
    price: "1,299",
    period: "per month",
    features: [
      "Up to 5,000 endpoints",
      "AI-powered threat hunting",
      "SIEM log management (500GB/day)",
      "Multi-channel alerting",
      "Custom SOAR playbooks",
      "Vulnerability management",
      "Threat intel integration",
      "24×7 SOC coverage",
    ],
    locked: ["Dedicated SOC team"],
    featured: true,
  },
  {
    plan: "Overlord",
    price: "Custom",
    period: "enterprise pricing",
    features: [
      "Unlimited endpoints",
      "Full SOAR automation suite",
      "Unlimited log ingestion",
      "Red team simulation",
      "Dedicated SOC team",
      "Custom threat intel feeds",
      "SLA-backed response times",
      "On-premise deployment option",
    ],
    locked: [],
    featured: false,
  },
];

export default function Pricing() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const els = sectionRef.current?.querySelectorAll(".fade-up");
    const obs = new IntersectionObserver(
      (e) => e.forEach((x) => x.isIntersecting && x.target.classList.add("visible")),
      { threshold: 0.1 }
    );
    els?.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <section id="pricing" ref={sectionRef} className="py-24 px-[5vw] bg-white">

      <div className="fade-up mb-14 text-center">
        <p className="sec-label justify-center">// mission packages</p>
        <h2 className="font-orbitron font-bold tracking-[0.06em] uppercase leading-tight mb-3 text-[#1a1a2e]"
          style={{ fontSize: "clamp(2rem,4.5vw,3.2rem)" }}>
          Choose Your <span className="text-[#00c853]">Defense</span> Tier
        </h2>
        <p className="font-rajdhani text-[#1a1a2e]/60 font-medium" style={{ fontSize: "1.1rem" }}>
          All plans include 14-day free trial. No credit card required.
        </p>
      </div>

      <div className="grid gap-[1px] bg-[rgba(0,200,83,0.15)] max-w-7xl mx-auto"
        style={{
          gridTemplateColumns: "repeat(auto-fit,minmax(270px,1fr))",
          border: "1px solid rgba(0,200,83,0.2)",
        }}>
        {PLANS.map((p, i) => (
          <div
            key={p.plan}
            className={`fade-up relative p-10 overflow-hidden transition-all duration-300 ${
              p.featured
                ? "bg-[#f4fcf6]"
                : "bg-white hover:bg-[#fafdfa]"
            }`}
            style={{
              borderRight: "1px solid rgba(0,200,83,0.1)",
              border: p.featured ? "2px solid rgba(0,200,83,0.5)" : undefined,
              transitionDelay: `${i * 100}ms`,
            }}
          >
            {/* Ribbon */}
            {p.featured && (
              <div className="ribbon absolute top-0 right-0 w-0 h-0 overflow-visible pointer-events-none" />
            )}

            {/* Top glow for featured */}
            {p.featured && (
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-[#00c853]"
                style={{ boxShadow: "0 0 15px rgba(0,200,83,0.6)" }} />
            )}

            <p className="font-mono text-[0.7rem] text-[rgba(0,200,83,0.8)] tracking-[0.25em] font-bold uppercase mb-3">
              {p.plan}
            </p>

            <div className="font-orbitron font-bold leading-none mb-1 text-[#1a1a2e]" style={{ fontSize: "2.4rem" }}>
              {p.price === "Custom" ? (
                <span className="text-[#00c853]">Custom</span>
              ) : (
                <>
                  <sup className="text-[1.2rem] text-[#1a1a2e]/50 font-semibold align-super">$</sup>
                  <span>{p.price}</span>
                </>
              )}
            </div>
            <p className="font-mono text-[0.68rem] text-[#1a1a2e]/40 font-bold mb-8">{p.period}</p>

            {/* Features */}
            <ul className="flex flex-col gap-[0.7rem] mb-8 list-none">
              {p.features.map((f) => (
                <li key={f} className="font-mono text-[0.73rem] text-[#1a1a2e]/80 font-semibold flex items-start gap-3">
                  <span className="text-[#00c853] text-base leading-none block mt-[2px] flex-shrink-0">›</span>
                  <span className="leading-tight">{f}</span>
                </li>
              ))}
              {p.locked.map((f) => (
                <li key={f} className="font-mono text-[0.73rem] text-[#1a1a2e]/30 font-medium flex items-start gap-3">
                  <span className="text-[#1a1a2e]/20 text-base leading-none block mt-[2px] flex-shrink-0">›</span>
                  <span className="leading-tight">{f}</span>
                </li>
              ))}
            </ul>

            {/* Button */}
            {p.featured ? (
              <button
                className="clip-skew w-full py-[1rem] font-orbitron text-[0.75rem] font-bold tracking-[0.12em] uppercase text-white bg-[#00c853] border-none transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,200,83,0.5)]"
                style={{ cursor: "none" }}
              >
                Start Free Trial
              </button>
            ) : (
              <button
                className="w-full py-[0.9rem] font-orbitron text-[0.75rem] font-bold tracking-[0.12em] uppercase text-[#1a1a2e]/60 bg-transparent border-2 border-[rgba(0,200,83,0.3)] transition-all duration-250 hover:text-[#00c853] hover:border-[rgba(0,200,83,0.6)]"
                style={{ cursor: "none" }}
              >
                {p.price === "Custom" ? "Contact Sales" : "Get Started"}
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Guarantee strip */}
      <div className="fade-up mt-12 flex flex-wrap items-center justify-center gap-8 py-5 border-t border-b border-[rgba(0,200,83,0.15)] bg-[#fdfefe]">
        {["99.9% Uptime SLA", "SOC 2 Type II Certified", "GDPR Compliant", "No Lock-in Contracts"].map((item) => (
          <span key={item} className="flex items-center gap-2 font-mono text-[0.75rem] text-[#1a1a2e]/50 font-bold tracking-[0.1em]">
            <span className="text-[#00c853] text-[1rem] leading-none">✓</span> {item}
          </span>
        ))}
      </div>
    </section>
  );
}