import { useState } from "react";
import logo from "../quotelogo.png";
import { C } from "./UI";

const ff = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

const MODES = [
  { id: "freelancer", icon: "🧑‍💻", title: "Freelancer",      desc: "Solo dev, designer, writer",   tags: ["Web Dev", "Design", "Content"] },
  { id: "agency",     icon: "🏢",   title: "Agency / Studio", desc: "Small team or creative studio",tags: ["Digital Agency", "Dev Shop"] },
  { id: "business",   icon: "👔",   title: "Consultant",      desc: "Coach, trainer, consultant",   tags: ["Consulting", "Coaching"] },
  { id: "contractor", icon: "🏗",   title: "Contractor",      desc: "Construction, interior, civil",tags: ["Construction", "Interior"] },
  { id: "product",    icon: "🛒",   title: "Product Seller",  desc: "Physical or digital goods",    tags: ["E-commerce", "Wholesale"] },
  { id: "custom",     icon: "✏️",   title: "Custom",          desc: "Start from scratch your way",  tags: ["Any industry"] },
];

export default function ModeSelector({ onSelect }) {
  const [selected, setSelected] = useState(null);
  const [hovering, setHovering] = useState(null);

  return (
    <div style={{
      minHeight: "100vh", background: C.base,
      fontFamily: ff, display: "flex",
      flexDirection: "column", alignItems: "center",
      justifyContent: "center", padding: "32px 16px",
    }}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <div style={{
          width: 48, height: 48, borderRadius: 12, margin: "0 auto 16px",
          background: "#FFFFFF", border: `1px solid ${C.surfaceBorder}`,
          overflow: "hidden", padding: 4,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <img src={logo} alt="DealDraft" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        </div>

        <h1 style={{
          fontSize: 26, fontWeight: 800, letterSpacing: -0.7, marginBottom: 8,
          color: C.text,
        }}>
          Choose your workspace
        </h1>
        <p style={{ fontSize: 13.5, color: C.textMuted, maxWidth: 380, lineHeight: 1.55, margin: "0 auto" }}>
          DealDraft adapts services, pricing structure, and PDF templates to your line of work.
        </p>
      </div>

      {/* Mode grid */}
      <div className="mode-grid" style={{
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
        gap: 10, maxWidth: 700, width: "100%", marginBottom: 24,
      }}>
        {MODES.map(m => {
          const isSelected = selected === m.id;
          const isHover    = hovering === m.id;
          return (
            <button
              type="button"
              key={m.id}
              onClick={() => setSelected(m.id)}
              onMouseEnter={() => setHovering(m.id)}
              onMouseLeave={() => setHovering(null)}
              style={{
                background: isSelected ? C.surfaceHigh : C.surface,
                border: `1.5px solid ${isSelected ? C.accent : isHover ? C.surfaceBorderHover : C.surfaceBorder}`,
                borderRadius: 10, padding: "16px 14px",
                cursor: "pointer", textAlign: "left",
                fontFamily: ff, transition: "border-color 0.15s, background 0.15s",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <span style={{ fontSize: 22 }}>{m.icon}</span>
                {isSelected && (
                  <div style={{
                    width: 18, height: 18, borderRadius: "50%",
                    background: C.accent,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                      <path d="M1 3.5l2.5 2.5L8 1" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                )}
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 4 }}>
                {m.title}
              </div>
              <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 10, lineHeight: 1.45 }}>
                {m.desc}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {m.tags.map(t => (
                  <span key={t} style={{
                    fontSize: 10.5, fontWeight: 500,
                    background: isSelected ? "#FFFFFF" : C.base,
                    color: C.textSub,
                    borderRadius: 5, padding: "2px 7px",
                    border: `1px solid ${C.surfaceBorder}`,
                  }}>{t}</span>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* Continue */}
      <button
        type="button"
        onClick={() => selected && onSelect(selected)}
        disabled={!selected}
        style={{
          padding: "11px 32px", borderRadius: 8,
          border: "none",
          background: selected ? C.accent : C.surfaceHigh,
          color: selected ? "#FFFFFF" : C.textMuted,
          fontSize: 14, fontWeight: 600,
          cursor: selected ? "pointer" : "not-allowed",
          fontFamily: ff, transition: "opacity 0.15s",
          opacity: selected ? 1 : 0.6,
        }}
      >
        {selected ? `Continue as ${MODES.find(m => m.id === selected)?.title} →` : "Select a profile to continue"}
      </button>

      <div style={{ marginTop: 12, fontSize: 11.5, color: C.textMuted }}>
        You can switch workspace mode anytime from the top bar or menu
      </div>
    </div>
  );
}
