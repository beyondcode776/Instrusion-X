import { useState, useEffect, useRef } from "react";

const MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

const DATA_SETS = {
  threats:    [42, 68, 55, 90, 73, 61, 88, 95, 77, 110, 98, 125],
  blocked:    [38, 65, 52, 85, 70, 58, 84, 92, 74, 106, 95, 122],
  incidents:  [8,  14, 9,  20, 16, 11, 18, 24, 15,  28, 22,  31],
};

const CARDS = [
  { val: "99.3%",  lbl: "Detection Rate",       trend: "+2.1%", up: true,  fill: 93 },
  { val: "< 90s",  lbl: "Mean Time to Respond",  trend: "-34%",  up: true,  fill: 78 },
  { val: "4.1TB",  lbl: "Data Analyzed Daily",   trend: "+18%",  up: true,  fill: 65 },
  { val: "1,247",  lbl: "Threats Neutralized",   trend: "+8.4%", up: true,  fill: 88 },
];

export default function Analytics() {
  const [active, setActive] = useState("threats");
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.2 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const els = sectionRef.current?.querySelectorAll(".fade-up");
    const obs = new IntersectionObserver(
      (e) => e.forEach((x) => x.isIntersecting && x.target.classList.add("visible")),
      { threshold: 0.1 }
    );
    els?.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const data = DATA_SETS[active];
  const maxVal = Math.max(...data);

  return (
    <section id="analytics" ref={sectionRef} className="py-24 px-[5vw] bg-black">

      <div className="fade-up mb-14">
        <p className="sec-label">// analytics & reporting</p>
        <h2 className="font-orbitron font-bold tracking-[0.06em] uppercase leading-tight"
          style={{ fontSize: "clamp(1.8rem,4vw,3rem)" }}>
          Security <span className="text-[#ff1a1a]">Intelligence</span> Dashboard
        </h2>
      </div>

      <div className="grid gap-6" style={{ gridTemplateColumns: "2fr 1fr", alignItems: "start" }}>

        {/* ── BAR CHART ── */}
        <div className="fade-up bg-[#030000] border border-[rgba(255,26,26,0.15)] p-6">
          {/* Controls */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {Object.keys(DATA_SETS).map((k) => (
              <button
                key={k}
                onClick={() => setActive(k)}
                className={`px-3 py-1 font-mono text-[0.58rem] tracking-[0.1em] border transition-all duration-200 uppercase ${
                  active === k
                    ? "text-[#ff1a1a] border-[rgba(255,26,26,0.5)] bg-[rgba(255,26,26,0.06)]"
                    : "text-white/30 border-[rgba(255,26,26,0.12)] hover:text-[#ff1a1a] hover:border-[rgba(255,26,26,0.35)]"
                }`}
                style={{ cursor: "none" }}
              >
                {k}
              </button>
            ))}
            <span className="ml-auto font-mono text-[0.55rem] text-white/25 self-center">FY 2024</span>
          </div>

          {/* Chart */}
          <div className="flex items-end gap-[6px]" style={{ height: 220 }}>
            {data.map((val, i) => {
              const pct = (val / maxVal) * 100;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2" style={{ height: "100%" }}>
                  <div className="flex-1 w-full flex items-end">
                    <div
                      className="w-full bg-[#ff1a1a] relative overflow-hidden group/bar"
                      style={{
                        height: visible ? `${pct}%` : "0%",
                        transition: `height 0.8s cubic-bezier(0.34,1.56,0.64,1) ${i * 60}ms`,
                        boxShadow: "0 0 10px rgba(255,26,26,0.4)",
                        minHeight: "4px",
                      }}
                    >
                      {/* Shimmer */}
                      <span className="absolute inset-0 opacity-0 group-hover/bar:opacity-100 transition-opacity"
                        style={{ background: "rgba(255,255,255,0.15)" }} />
                      {/* Value tooltip */}
                      <span className="absolute -top-6 left-1/2 -translate-x-1/2 font-mono text-[0.5rem] text-[#ff1a1a] opacity-0 group-hover/bar:opacity-100 whitespace-nowrap transition-opacity">
                        {val}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-[0.5rem] text-white/25">{MONTHS[i]}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── METRIC CARDS ── */}
        <div className="fade-up flex flex-col gap-3">
          {CARDS.map((c) => (
            <div key={c.lbl}
              className="p-5 bg-[#030000] border border-[rgba(255,26,26,0.12)] relative overflow-hidden group hover:border-[rgba(255,26,26,0.3)] transition-all duration-250">
              <div className="flex items-start justify-between mb-1">
                <span className="font-orbitron text-[1.45rem] font-bold text-[#ff1a1a]"
                  style={{ textShadow: "0 0 18px rgba(255,26,26,0.45)" }}>
                  {c.val}
                </span>
                <span className={`font-mono text-[0.58rem] ${c.up ? "text-[#00ff88]" : "text-[#ff1a1a]"}`}>
                  {c.trend}
                </span>
              </div>
              <p className="font-mono text-[0.58rem] text-white/30 tracking-[0.12em] mb-3">{c.lbl}</p>
              <div className="h-[3px] bg-white/5">
                <div className="h-full bg-[#ff1a1a]"
                  style={{
                    width: visible ? `${c.fill}%` : "0%",
                    transition: "width 1.2s ease-out 0.3s",
                    boxShadow: "0 0 6px rgba(255,26,26,0.5)",
                  }} />
              </div>
              {/* Hover corner accent */}
              <div className="absolute bottom-0 right-0 w-0 h-0 group-hover:w-5 group-hover:h-5 border-b border-r border-[rgba(255,26,26,0.3)] transition-all duration-300" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}