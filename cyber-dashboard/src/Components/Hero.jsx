import { useEffect, useRef, useState } from "react";

export default function Hero({ onScanClick }) {

  const canvasRef = useRef(null);
  const [textVisible, setTextVisible] = useState(false);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);
    const cx = W / 2, cy = H / 2;

    const onResize = () => {
      canvas.width = W = window.innerWidth;
      canvas.height = H = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    // ── PARTICLES ──
    const COUNT = 420;
    const particles = [];

    // Random star start positions
    for (let i = 0; i < COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 300 + Math.random() * 600;
      particles.push({
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        size: Math.random() * 1.8 + 0.3,
        speed: Math.random() * 0.3 + 0.05,
        alpha: Math.random(),
        // Globe target
        gx: 0, gy: 0, gz: 0,
        // Text target
        tx: 0, ty: 0,
        phase: "roaming", // roaming → gathering → globe → shrink → text
        t: Math.random() * Math.PI * 2,
        dt: (Math.random() * 0.008 + 0.003) * (Math.random() < 0.5 ? 1 : -1),
        orbitR: Math.random() * 180 + 50,
      });
    }

    // ── GLOBE TARGETS (sphere surface) ──
    const RADIUS = Math.min(W, H) * 0.22;
    for (let i = 0; i < COUNT; i++) {
      const phi = Math.acos(1 - 2 * (i / COUNT));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      particles[i].gx = cx + RADIUS * Math.sin(phi) * Math.cos(theta);
      particles[i].gy = cy + RADIUS * Math.sin(phi) * Math.sin(theta);
    }

    // ── TEXT TARGETS (pixel-sample INTRUDER-X) ──
    const offCanvas = document.createElement("canvas");
    offCanvas.width = W;
    offCanvas.height = H;
    const offCtx = offCanvas.getContext("2d");
    const fontSize = Math.min(W * 0.12, 140);
    offCtx.fillStyle = "#fff";
    offCtx.font = `900 ${fontSize}px 'Orbitron', sans-serif`;
    offCtx.textAlign = "center";
    offCtx.textBaseline = "middle";
    offCtx.fillText("INTR-X", W / 2, H / 2);
    const imgData = offCtx.getImageData(0, 0, W, H);
    const textPts = [];
    for (let i = 0; i < imgData.data.length; i += 4) {
      if (imgData.data[i + 3] > 128) {
        const px = (i / 4) % W;
        const py = Math.floor(i / 4 / W);
        if (Math.random() < 0.065) textPts.push({ x: px, y: py });
      }
    }
    // Assign text targets
    for (let i = 0; i < COUNT; i++) {
      if (textPts.length > 0) {
        const tp = textPts[i % textPts.length];
        particles[i].tx = tp.x;
        particles[i].ty = tp.y;
      } else {
        particles[i].tx = cx + (Math.random() - 0.5) * 400;
        particles[i].ty = cy + (Math.random() - 0.5) * 100;
      }
    }

    // ── PHASE TIMELINE (ms) ──
    const GATHER_START = 2000;
    const GLOBE_START  = 4000;
    const SHRINK_START = 7500;
    const TEXT_START   = 9500;
    const SCROLL_AT    = 12000;

    let startTime = null;
    let globeRot = 0;

    function lerp(a, b, t) { return a + (b - a) * Math.min(t, 1); }
    function easeInOut(t) { return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; }

    function draw(ts) {
      if (!startTime) startTime = ts;
      const elapsed = ts - startTime;
      animRef.current = requestAnimationFrame(draw);

      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(0, 0, W, H);

      globeRot += 0.003;

      particles.forEach((p) => {
        let tx = p.x, ty = p.y;

        if (elapsed < GATHER_START) {
          // Roaming
          p.t += p.dt;
          tx = cx + Math.cos(p.t) * p.orbitR * (0.4 + Math.random() * 0.01);
          ty = cy + Math.sin(p.t) * p.orbitR * 0.5;
          p.x += (tx - p.x) * 0.01;
          p.y += (ty - p.y) * 0.01;
        } else if (elapsed < GLOBE_START) {
          // Gathering to globe
          const prog = easeInOut((elapsed - GATHER_START) / (GLOBE_START - GATHER_START));
          // Rotate globe targets
          const cos = Math.cos(globeRot), sin = Math.sin(globeRot);
          const rx = (p.gx - cx) * cos - 0 * sin + cx;
          const ry = p.gy;
          p.x = lerp(p.x, rx, 0.04 + prog * 0.04);
          p.y = lerp(p.y, ry, 0.04 + prog * 0.04);
        } else if (elapsed < SHRINK_START) {
          // Spinning globe
          const cos = Math.cos(globeRot * 1.5), sin = Math.sin(globeRot * 1.5);
          const rx = (p.gx - cx) * cos + cx;
          const ry = p.gy;
          p.x = lerp(p.x, rx, 0.06);
          p.y = lerp(p.y, ry, 0.06);
        } else if (elapsed < TEXT_START) {
          // Shrink + explode toward text
          const prog = easeInOut((elapsed - SHRINK_START) / (TEXT_START - SHRINK_START));
          p.x = lerp(p.x, p.tx, prog * 0.06);
          p.y = lerp(p.y, p.ty, prog * 0.06);
        } else {
          // Settle into text
          p.x = lerp(p.x, p.tx, 0.08);
          p.y = lerp(p.y, p.ty, 0.08);
        }

        // Draw particle
        const alpha = elapsed > TEXT_START
          ? 0.7 + Math.sin(ts * 0.003 + p.t) * 0.3
          : 0.5 + Math.random() * 0.5;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,${Math.floor(160 + Math.random() * 40)},${Math.floor(60 + Math.random() * 30)},${alpha.toFixed(2)})`;
        ctx.shadowColor = "#00c853";
        ctx.shadowBlur = elapsed > GLOBE_START ? 6 : 3;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Show text overlay after particles settle
      if (elapsed > TEXT_START + 800 && !textVisible) {
        setTextVisible(true);
      }

      // Auto-scroll
      if (elapsed > SCROLL_AT) {
        cancelAnimationFrame(animRef.current);
        setTimeout(() => {
          document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
        }, 400);
      }
    }

    animRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section
      id="hero"
      className="relative w-full h-screen flex items-center justify-center overflow-hidden"
      style={{ background: "radial-gradient(ellipse at center, #e8f5e9 0%, #fff 70%)" }}
    >
      <canvas ref={canvasRef} id="hero-canvas" />

      {/* Overlay content — fades in after particles form text */}
      <div
        className={`absolute z-10 text-center transition-all duration-1000 ${
          textVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        <p className="font-mono text-[0.7rem] text-[#00c853] tracking-[0.35em] mb-6 uppercase">
          [ Real-Time Intrusion Defense ]
        </p>

        <h1
          className="font-orbitron font-black leading-none tracking-[0.1em] uppercase mb-6"
          style={{
            fontSize: "clamp(3.5rem, 10vw, 8rem)",
            textShadow: "0 0 40px rgba(0,200,83,0.45), 0 0 80px rgba(0,200,83,0.2)",
          }}
        >
          <span className="text-[#1a1a2e]">INTRUDER</span>
          <span className="text-[#00c853]" style={{ animation: "xFlicker 4s ease-in-out infinite" }}>
            -X
          </span>
        </h1>

        <p className="font-rajdhani font-light tracking-[0.2em] uppercase text-[#1a1a2e]/50 mb-10"
          style={{ fontSize: "clamp(0.9rem, 2vw, 1.15rem)" }}>
          Powered by Intelligent Monitoring &amp; Automation
        </p>

        <div className="flex gap-5 justify-center flex-wrap">
          <button
            onClick={onScanClick}
            className="clip-skew relative overflow-hidden font-orbitron text-[0.72rem] font-bold tracking-[0.15em] uppercase text-white bg-[#00c853] px-10 py-4 no-underline transition-all duration-300 group border-none"
            style={{ boxShadow: "0 0 24px rgba(0,200,83,0.55)", cursor: "none" }}
          >
            <span className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-full transition-transform duration-500 skew-x-12" />
            Start Monitoring
          </button>

          <a
            href="#features"
            className="clip-skew font-orbitron text-[0.72rem] font-semibold tracking-[0.15em] uppercase text-[#00c853] border border-[rgba(0,200,83,0.5)] px-10 py-4 no-underline hover:bg-[rgba(0,200,83,0.07)] hover:border-[#00c853] transition-all duration-300"
          >
            Explore Features
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        style={{ animation: "scrollFade 2s ease-in-out infinite" }}
      >
        <span className="font-mono text-[0.55rem] tracking-[0.25em] text-[#00c853]">SCROLL</span>
        <div className="w-5 h-7 border border-[rgba(0,200,83,0.35)] rounded-[10px] relative">
          <span
            className="absolute top-[4px] left-1/2 -translate-x-1/2 w-[3px] h-2 bg-[#00c853] rounded-full"
            style={{ animation: "scrollDot 2s ease-in-out infinite" }}
          />
        </div>
      </div>

      {/* Corner decorations */}
      {["top-4 left-4 border-t border-l", "top-4 right-4 border-t border-r", "bottom-4 left-4 border-b border-l", "bottom-4 right-4 border-b border-r"].map((cls, i) => (
        <div key={i} className={`absolute w-8 h-8 ${cls} border-[rgba(0,200,83,0.35)]`} />
      ))}
    </section>
  );
}