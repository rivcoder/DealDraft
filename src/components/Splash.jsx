import { useEffect, useState } from "react";
import logo from "../quotelogo.png";
import { C } from "./UI";

const ff = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

export default function Splash({ onDone }) {
  const [phase, setPhase] = useState(0); // 0=hidden, 1=logo, 2=text, 3=fadeout

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 80);
    const t2 = setTimeout(() => setPhase(2), 400);
    const t3 = setTimeout(() => setPhase(3), 1700);
    const t4 = setTimeout(() => onDone(), 2200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [onDone]);

  return (
    <div style={{
      position: "fixed", inset: 0, background: C.base,
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      fontFamily: ff, overflow: "hidden",
      opacity: phase === 3 ? 0 : 1,
      transition: "opacity 0.45s ease",
    }}>
      <div style={{
        opacity: phase >= 1 ? 1 : 0,
        transform: phase >= 1 ? "scale(1) translateY(0)" : "scale(0.92) translateY(12px)",
        transition: "all 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
        display: "flex", flexDirection: "column", alignItems: "center",
      }}>
        <div style={{
          width: 72, height: 72, borderRadius: 16,
          background: "#FFFFFF", border: `1px solid ${C.surfaceBorder}`,
          overflow: "hidden", padding: 6,
          display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: 22,
        }}>
          <img src={logo} alt="DealDraft" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        </div>

        <div style={{
          opacity: phase >= 2 ? 1 : 0,
          transform: phase >= 2 ? "translateY(0)" : "translateY(8px)",
          transition: "all 0.45s ease 0.08s",
          textAlign: "center",
        }}>
          <div style={{
            fontSize: 30, fontWeight: 800, letterSpacing: -0.9,
            color: C.text, marginBottom: 6,
          }}>
            DealDraft
          </div>
          <div style={{
            fontSize: 11.5, color: C.textMuted,
            letterSpacing: 2.5, textTransform: "uppercase", fontWeight: 600,
          }}>
            Quotations & Proposals
          </div>
        </div>
      </div>

      <div style={{
        position: "absolute", bottom: 48,
        display: "flex", flexDirection: "column", alignItems: "center",
        opacity: phase >= 2 ? 1 : 0, transition: "opacity 0.35s ease",
      }}>
        <div style={{ width: 56, height: 3, background: C.surfaceBorder, borderRadius: 99, overflow: "hidden" }}>
          <div style={{
            height: "100%", borderRadius: 99,
            background: C.accent,
            width: phase >= 2 ? "100%" : "0%",
            transition: "width 1.2s cubic-bezier(0.4, 0, 0.2, 1)",
          }} />
        </div>
      </div>
    </div>
  );
}
