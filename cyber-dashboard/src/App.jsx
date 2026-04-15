import { useEffect, useRef, useState } from "react";
import Navbar          from "./Components/Navbar";
import Hero            from "./Components/Hero";
import Features        from "./Components/Features";
import Monitoring      from "./Components/Monitoring";
import ThreatIntel     from "./Components/ThreatIntel";
import Pricing         from "./Components/Pricing";
import Contact         from "./Components/Contact";
import Footer          from "./Components/Footer";
import URLScannerModal from "./Components/URLScannerModal";

function SectionDivider() {
  return <div className="sec-divider" />;
}

export default function App() {
  const cursorRef = useRef(null);
  const ringRef   = useRef(null);

  // ── Scanner modal state ──
  const [scannerOpen, setScannerOpen]   = useState(false);
  const [lastScanResult, setLastScanResult] = useState(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const ring   = ringRef.current;
    if (!cursor || !ring) return;

    let mx = 0, my = 0, rx = 0, ry = 0;

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursor.style.left = `${mx}px`;
      cursor.style.top  = `${my}px`;
    };

    const animate = () => {
      rx += (mx - rx) * 0.14;
      ry += (my - ry) * 0.14;
      ring.style.left = `${rx}px`;
      ring.style.top  = `${ry}px`;
      requestAnimationFrame(animate);
    };
    animate();

    const grow = () => {
      cursor.style.width  = "20px";
      cursor.style.height = "20px";
      cursor.style.background = "rgba(0,200,83,0.4)";
    };
    const shrink = () => {
      cursor.style.width  = "12px";
      cursor.style.height = "12px";
      cursor.style.background = "#00c853";
    };

    document.addEventListener("mousemove", onMove);
    document.querySelectorAll("a,button,[style*='cursor: none']").forEach((el) => {
      el.addEventListener("mouseenter", grow);
      el.addEventListener("mouseleave", shrink);
    });

    return () => {
      document.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <>
      {/* Scanlines */}
      <div className="scanlines" />

      {/* Custom cursor */}
      <div ref={cursorRef} className="cursor" />
      <div ref={ringRef}   className="cursor-ring" />

      {/* URL Scanner Modal */}
      <URLScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanResult={(data) => {
          setLastScanResult(data);
          setScannerOpen(false);
        }}
      />

      <Navbar onScanClick={() => setScannerOpen(true)} />

      <main>
        <Hero onScanClick={() => setScannerOpen(true)} />
        <SectionDivider />
        <Features />
        <SectionDivider />
        <Monitoring scanResult={lastScanResult} />
        <SectionDivider />
        <ThreatIntel scanResult={lastScanResult} />
        <SectionDivider />
        <Pricing />
        <SectionDivider />
        <Contact />
      </main>

      <Footer />
    </>
  );
}