import { useState, useEffect } from "react";

const NAV_LINKS = [
  { label: "Features",   href: "#features"   },
  { label: "Monitoring", href: "#monitoring"  },
  { label: "Threats",    href: "#threats"     },
 
  { label: "Pricing",    href: "#pricing"     },
  { label: "Contact",    href: "#contact"     },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`nav-scanner fixed top-0 left-0 w-full z-[1000] flex items-center justify-between px-8 h-[70px] transition-all duration-300 ${
        scrolled
          ? "bg-white/95 border-b border-[rgba(0,200,83,0.5)] shadow-[0_0_30px_rgba(0,200,83,0.12)]"
          : "bg-white/80 border-b border-[rgba(0,200,83,0.18)]"
      } backdrop-blur-[14px] overflow-visible`}
      style={{ position: "fixed" }}
    >
      {/* ── LOGO LEFT ── */}
      <a href="#hero" className="flex items-center gap-3 no-underline group">
        {/* Hexagon logo icon */}
        <div className="w-[44px] h-[44px] relative flex-shrink-0">
          <svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"
            style={{ filter: "drop-shadow(0 0 8px #00c853)", animation: "logoPulse 2.5s ease-in-out infinite" }}>
            <polygon
              points="22,2 40,12 40,32 22,42 4,32 4,12"
              stroke="#00c853" strokeWidth="1.5" fill="rgba(0,200,83,0.06)"
            />
            <polygon
              points="22,8 36,16 36,30 22,38 8,30 8,16"
              stroke="rgba(0,200,83,0.35)" strokeWidth="0.8" fill="none"
            />
            {/* X inside */}
            <line x1="15" y1="15" x2="29" y2="29" stroke="#00c853" strokeWidth="2.5" strokeLinecap="round"/>
            <line x1="29" y1="15" x2="15" y2="29" stroke="#00c853" strokeWidth="2.5" strokeLinecap="round"/>
            {/* Center dot */}
            <circle cx="22" cy="22" r="2.5" fill="#00c853"/>
          </svg>
        </div>

        {/* Brand text */}
        <div className="flex flex-col leading-none">
          <span
            className="font-orbitron font-black text-[1.5rem] tracking-[0.15em] text-[#1a1a2e]"
            style={{ textShadow: "0 0 18px rgba(0,200,83,0.55)" }}
          >
            INTRUDER<span className="text-[#00c853]">-X</span>
          </span>
          <span className="font-mono text-[0.6rem] text-[rgba(0,200,83,0.6)] tracking-[0.3em] mt-[3px]">
            REAL-TIME DEFENSE
          </span>
        </div>
      </a>

      {/* ── NAV LINKS RIGHT (desktop) ── */}
      <ul className="hidden lg:flex items-center gap-[2px] list-none">
        {NAV_LINKS.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="relative block px-4 py-2 font-orbitron text-[0.7rem] font-semibold tracking-[0.12em] uppercase text-[#1a1a2e]/60 no-underline transition-colors duration-200 hover:text-[#1a1a2e] group/link"
            >
              {link.label}
              {/* underline bar */}
              <span className="absolute bottom-0 left-1/2 right-1/2 h-[2px] bg-[#00c853] transition-all duration-250 group-hover/link:left-0 group-hover/link:right-0"
                style={{ boxShadow: "0 0 8px #00c853" }} />
            </a>
          </li>
        ))}

        {/* CTA button */}
        <li className="ml-4">
          <a
            href="#monitoring"
            className="clip-skew-sm relative flex items-center gap-2 px-5 py-2 font-orbitron text-[0.7rem] font-bold tracking-[0.12em] uppercase text-[#00c853] border border-[#00c853] no-underline overflow-hidden group/cta transition-all duration-250"
          >
            <span className="absolute inset-0 bg-[#00c853] translate-x-[-100%] group-hover/cta:translate-x-0 transition-transform duration-250" />
            <span className="relative z-10 group-hover/cta:text-white transition-colors duration-250">
              Start Monitoring
            </span>
            <svg className="relative z-10 w-3 h-3 group-hover/cta:text-white transition-colors duration-250" viewBox="0 0 12 12" fill="currentColor">
              <path d="M1 6h10M6 1l5 5-5 5"/>
            </svg>
          </a>
        </li>
      </ul>

      {/* ── MOBILE HAMBURGER ── */}
      <button
        className="lg:hidden flex flex-col gap-[5px] p-2 cursor-pointer bg-transparent border-none"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle menu"
      >
        {[0, 1, 2].map((i) => (
          <span key={i} className="block w-6 h-[1px] bg-[#00c853]"
            style={{ boxShadow: "0 0 6px #00c853" }} />
        ))}
      </button>

      {/* ── MOBILE MENU ── */}
      {menuOpen && (
        <div className="lg:hidden absolute top-[70px] left-0 right-0 bg-white/98 border-b border-[rgba(0,200,83,0.3)] py-4 px-6 flex flex-col gap-3">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="font-orbitron text-[0.65rem] tracking-[0.15em] uppercase text-[#1a1a2e]/60 hover:text-[#00c853] no-underline transition-colors py-2 border-b border-[rgba(0,200,83,0.08)]"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#monitoring"
            onClick={() => setMenuOpen(false)}
            className="clip-skew-sm mt-2 text-center font-orbitron text-[0.65rem] font-bold tracking-[0.12em] uppercase text-white bg-[#00c853] py-3 no-underline"
            style={{ boxShadow: "0 0 20px rgba(0,200,83,0.5)" }}
          >
            Start Monitoring
          </a>
        </div>
      )}
    </nav>
  );
}