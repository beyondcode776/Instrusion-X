export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="border-t border-[rgba(0,200,83,0.15)] bg-white"
    >
      <div className="max-w-7xl mx-auto px-[5vw] py-6 flex flex-col sm:flex-row items-center justify-between gap-4">

        {/* Logo / Brand */}
        <div className="flex items-center gap-3">
          <span
            className="w-2 h-2 rounded-full bg-[#00c853] flex-shrink-0"
            style={{ boxShadow: "0 0 6px #00c853", animation: "blinkDot 1.5s ease-in-out infinite" }}
          />
          <span className="font-orbitron font-black text-[1rem] tracking-[0.15em] text-[#1a1a2e] uppercase">
            Intruder<span className="text-[#00c853]">-X</span>
          </span>
        </div>

        {/* Copyright */}
        <p className="font-mono text-[0.65rem] text-[#1a1a2e]/40 font-semibold tracking-[0.1em] text-center">
          © {year} IntruderX. All rights reserved.
        </p>

        {/* Nav links */}
        <nav className="flex items-center gap-5">
          {["#features", "#monitoring", "#threats", "#pricing", "#contact"].map((href) => (
            <a
              key={href}
              href={href}
              className="font-mono text-[0.62rem] font-bold tracking-[0.1em] uppercase text-[#1a1a2e]/40 hover:text-[#00c853] transition-colors"
              style={{ cursor: "none" }}
            >
              {href.replace("#", "")}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}