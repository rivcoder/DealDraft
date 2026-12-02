// ─── DESIGN SYSTEM — DealDraft Neutral Editorial ──────────────────────────────
// Typography: Inter | Palette: Alabaster stone canvas, pure white surfaces, ink accents

export const C = {
  // Backgrounds
  base:               "#F7F7F5",
  surface:            "#FFFFFF",
  surfaceHigh:        "#F0F0EC",
  surfaceBorder:      "#E5E5E0",
  surfaceBorderHover: "#C9C9C2",

  // Text
  text:               "#111113",
  textSub:            "#4B4B52",
  textMuted:          "#73737D",

  // Accent (Neutral Ink)
  accent:             "#18181B",
  accentLight:        "#27272A",
  accentGlow:         "rgba(24,24,27,0.08)",
  accentGrad:         "#18181B",

  // Status
  success:            "#15803D",
  successGlow:        "rgba(21,128,61,0.10)",
  danger:             "#DC2626",
  dangerGlow:         "rgba(220,38,38,0.10)",
  warning:            "#B45309",
  warningGlow:        "rgba(180,83,9,0.10)",

  // Legacy aliases
  bg:                 "#FFFFFF",
  bgSub:              "#F7F7F5",
  bgHover:            "#F0F0EC",
  border:             "#E5E5E0",
  borderStrong:       "#C9C9C2",
};

const ff = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

export function SectionTitle({ children, sub }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: C.text, letterSpacing: -0.5, lineHeight: 1.25, margin: 0 }}>
        {children}
      </h1>
      {sub && (
        <p style={{ fontSize: 13, color: C.textMuted, marginTop: 5, marginBottom: 0, lineHeight: 1.5 }}>{sub}</p>
      )}
    </div>
  );
}

export function FieldLabel({ children, error }) {
  return (
    <label style={{
      fontSize: 12, fontWeight: 600,
      color: error ? C.danger : C.textSub,
      display: "block", marginBottom: 6,
    }}>
      {children}
    </label>
  );
}

export function TextInput({ label, value, onChange, placeholder, type = "text", error, hint }) {
  return (
    <div style={{ width: "100%" }}>
      {label && <FieldLabel error={error}>{label}</FieldLabel>}
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="dd-input"
        style={{
          width: "100%", padding: "10px 12px",
          borderRadius: 8,
          border: `1px solid ${error ? C.danger : C.surfaceBorder}`,
          background: C.surface,
          color: C.text, fontSize: 14,
          outline: "none", boxSizing: "border-box",
          fontFamily: ff,
          transition: "border-color 0.15s, box-shadow 0.15s",
        }}
        onFocus={e => {
          e.target.style.borderColor = C.accent;
          e.target.style.boxShadow = `0 0 0 3px ${C.accentGlow}`;
        }}
        onBlur={e => {
          e.target.style.borderColor = error ? C.danger : C.surfaceBorder;
          e.target.style.boxShadow = "none";
        }}
      />
      {error && <div style={{ fontSize: 11, color: C.danger, marginTop: 5 }}>{error}</div>}
      {hint && !error && <div style={{ fontSize: 11, color: C.textMuted, marginTop: 5 }}>{hint}</div>}
    </div>
  );
}

export function TextArea({ label, value, onChange, placeholder, rows = 3, hint }) {
  return (
    <div style={{ width: "100%" }}>
      {label && <FieldLabel>{label}</FieldLabel>}
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="dd-input"
        style={{
          width: "100%", padding: "10px 12px",
          borderRadius: 8, border: `1px solid ${C.surfaceBorder}`,
          background: C.surface, color: C.text, fontSize: 14,
          outline: "none", resize: "vertical",
          boxSizing: "border-box", fontFamily: ff,
          lineHeight: 1.6, transition: "border-color 0.15s, box-shadow 0.15s",
        }}
        onFocus={e => {
          e.target.style.borderColor = C.accent;
          e.target.style.boxShadow = `0 0 0 3px ${C.accentGlow}`;
        }}
        onBlur={e => {
          e.target.style.borderColor = C.surfaceBorder;
          e.target.style.boxShadow = "none";
        }}
      />
      {hint && <div style={{ fontSize: 11, color: C.textMuted, marginTop: 5 }}>{hint}</div>}
    </div>
  );
}

export function SelectInput({ label, value, onChange, options, hint }) {
  return (
    <div style={{ width: "100%" }}>
      {label && <FieldLabel>{label}</FieldLabel>}
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="dd-input"
        style={{
          width: "100%", padding: "10px 36px 10px 12px",
          borderRadius: 8, border: `1px solid ${C.surfaceBorder}`,
          background: C.surface, color: value ? C.text : C.textMuted,
          fontSize: 14, outline: "none",
          boxSizing: "border-box", fontFamily: ff,
          cursor: "pointer", appearance: "none",
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%2373737D' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center",
          transition: "border-color 0.15s, box-shadow 0.15s",
        }}
        onFocus={e => {
          e.target.style.borderColor = C.accent;
          e.target.style.boxShadow = `0 0 0 3px ${C.accentGlow}`;
        }}
        onBlur={e => {
          e.target.style.borderColor = C.surfaceBorder;
          e.target.style.boxShadow = "none";
        }}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value} style={{ background: "#FFFFFF", color: C.text }}>{opt.label}</option>
        ))}
      </select>
      {hint && <div style={{ fontSize: 11, color: C.textMuted, marginTop: 5 }}>{hint}</div>}
    </div>
  );
}

export function Toggle({ label, checked, onChange, sublabel }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} style={{
      display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
      background: checked ? C.surfaceHigh : "transparent",
      border: `1px solid ${checked ? C.surfaceBorderHover : C.surfaceBorder}`,
      borderRadius: 8, padding: "11px 14px",
      cursor: "pointer", color: C.text, width: "100%",
      fontFamily: ff, transition: "background 0.15s, border-color 0.15s",
    }}>
      <div style={{ textAlign: "left" }}>
        <div style={{ fontSize: 13.5, fontWeight: 500, color: C.text }}>{label}</div>
        {sublabel && <div style={{ fontSize: 12, color: C.textMuted, marginTop: 2 }}>{sublabel}</div>}
      </div>
      <div style={{
        width: 36, height: 20, borderRadius: 99, flexShrink: 0,
        background: checked ? C.accent : "#D4D4CE",
        position: "relative", transition: "background 0.18s",
      }}>
        <div style={{
          width: 14, height: 14, borderRadius: "50%", background: "#fff",
          position: "absolute", top: 3, left: checked ? 19 : 3,
          transition: "left 0.18s", boxShadow: "0 1px 2px rgba(0,0,0,0.18)",
        }} />
      </div>
    </button>
  );
}

export function ChoiceCard({ option, selected, onClick }) {
  return (
    <button type="button" onClick={onClick} style={{
      background: selected ? C.surfaceHigh : C.surface,
      border: `1.5px solid ${selected ? C.accent : C.surfaceBorder}`,
      borderRadius: 8, padding: "11px 13px",
      cursor: "pointer", textAlign: "left",
      color: C.text, width: "100%",
      fontFamily: ff, transition: "background 0.15s, border-color 0.15s",
    }}
    onMouseEnter={e => { if (!selected) { e.currentTarget.style.background = "#FAFAF8"; e.currentTarget.style.borderColor = C.surfaceBorderHover; } }}
    onMouseLeave={e => { if (!selected) { e.currentTarget.style.background = C.surface; e.currentTarget.style.borderColor = C.surfaceBorder; } }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 9, minWidth: 0, flex: 1 }}>
          {option.icon && <span style={{ fontSize: 16, lineHeight: 1.3, flexShrink: 0 }}>{option.icon}</span>}
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: 13.5, color: C.text, lineHeight: 1.3 }}>{option.label}</div>
            {option.desc && <div style={{ fontSize: 12, color: C.textMuted, marginTop: 2, lineHeight: 1.4 }}>{option.desc}</div>}
            {option.price !== undefined && option.price > 0 && (
              <div style={{ fontSize: 12, color: C.text, marginTop: 4, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                ₹{option.price.toLocaleString("en-IN")}
              </div>
            )}
          </div>
        </div>
        <div style={{
          width: 16, height: 16, borderRadius: "50%", flexShrink: 0, marginTop: 2,
          border: `1.5px solid ${selected ? C.accent : "#C4C4BC"}`,
          background: selected ? C.accent : "transparent",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.15s",
        }}>
          {selected && <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#fff" }} />}
        </div>
      </div>
    </button>
  );
}

export function FeatureToggle({ option, checked, onChange }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} style={{
      display: "flex", alignItems: "center", gap: 10,
      background: checked ? C.surfaceHigh : "transparent",
      border: "none",
      borderBottom: `1px solid ${C.surfaceBorder}`,
      borderRadius: 0,
      padding: "11px 10px",
      cursor: "pointer", color: C.text,
      textAlign: "left", width: "100%",
      fontFamily: ff, transition: "background 0.12s",
    }}
    onMouseEnter={e => { if (!checked) e.currentTarget.style.background = "#FAFAF8"; }}
    onMouseLeave={e => { if (!checked) e.currentTarget.style.background = "transparent"; }}
    >
      <div style={{
        width: 16, height: 16, borderRadius: 4, flexShrink: 0,
        border: `1.5px solid ${checked ? C.accent : "#BEBEB6"}`,
        background: checked ? C.accent : "#FFFFFF",
        display: "flex", alignItems: "center", justifyContent: "center",
        transition: "all 0.12s",
      }}>
        {checked && (
          <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
            <path d="M1 3.5l2.3 2.3L8 1" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
      {option.icon && <span style={{ fontSize: 14, flexShrink: 0 }}>{option.icon}</span>}
      <span style={{ flex: 1, fontSize: 13.5, color: C.text, fontWeight: checked ? 600 : 400 }}>{option.label}</span>
      {option.price !== undefined && (
        <span style={{ fontSize: 12.5, color: checked ? C.text : C.textMuted, fontWeight: checked ? 600 : 500, fontVariantNumeric: "tabular-nums" }}>
          +₹{option.price.toLocaleString("en-IN")}
        </span>
      )}
    </button>
  );
}

export function PriceRow({ label, value, bold, big, color, sub }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between",
      alignItems: "baseline", padding: "9px 0",
      borderBottom: `1px solid ${C.surfaceBorder}`,
    }}>
      <div>
        <span style={{ fontSize: bold ? 14 : 13, fontWeight: bold ? 600 : 400, color: bold ? C.text : C.textSub }}>
          {label}
        </span>
        {sub && <div style={{ fontSize: 11, color: C.textMuted }}>{sub}</div>}
      </div>
      <span style={{
        fontSize: big ? 18 : 13, fontWeight: bold ? 700 : 500,
        color: color || (bold ? C.text : C.textSub),
        fontVariantNumeric: "tabular-nums",
      }}>
        {value}
      </span>
    </div>
  );
}

export function Card({ children, style = {} }) {
  return (
    <div className="dd-card" style={{
      background: C.surface,
      borderRadius: 10,
      border: `1px solid ${C.surfaceBorder}`,
      padding: "20px 22px",
      ...style
    }}>
      {children}
    </div>
  );
}

export function CardTitle({ children }) {
  return (
    <div style={{
      fontSize: 12, fontWeight: 600, color: C.textMuted,
      marginBottom: 14, textTransform: "uppercase", letterSpacing: 0.6
    }}>
      {children}
    </div>
  );
}

export function Btn({ children, onClick, variant = "primary", style = {}, disabled = false }) {
  const variants = {
    primary: { background: C.accent, color: "#FFFFFF", border: `1px solid ${C.accent}` },
    ghost:   { background: C.surface, color: C.textSub, border: `1px solid ${C.surfaceBorder}` },
    danger:  { background: C.surface, color: C.danger, border: `1px solid rgba(220,38,38,0.3)` },
    success: { background: C.successGlow, color: C.success, border: `1px solid rgba(21,128,61,0.3)` },
    outline: { background: "transparent", color: C.text, border: `1px solid ${C.surfaceBorderHover}` },
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "9px 16px", borderRadius: 8, fontSize: 13, fontWeight: 600,
        cursor: disabled ? "not-allowed" : "pointer", fontFamily: ff,
        opacity: disabled ? 0.45 : 1, transition: "background 0.15s, border-color 0.15s, opacity 0.15s",
        ...variants[variant], ...style,
      }}
      onMouseEnter={e => { if (!disabled) { e.currentTarget.style.opacity = "0.88"; } }}
      onMouseLeave={e => { if (!disabled) { e.currentTarget.style.opacity = "1"; } }}
    >
      {children}
    </button>
  );
}

export function Slider({ label, value, onChange, min = 0, max = 100, step = 5, format = v => `${v}%`, sublabel }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, alignItems: "center" }}>
        <FieldLabel>{label}</FieldLabel>
        <span style={{
          fontSize: 13, fontWeight: 600, color: C.text,
          background: C.surfaceHigh, padding: "3px 9px",
          borderRadius: 6, fontVariantNumeric: "tabular-nums",
          border: `1px solid ${C.surfaceBorder}`,
        }}>{format(value)}</span>
      </div>
      {sublabel && <div style={{ fontSize: 11.5, color: C.textMuted, marginBottom: 8 }}>{sublabel}</div>}
      <div style={{ position: "relative", padding: "4px 0" }}>
        <div style={{
          height: 6, borderRadius: 99, background: "#E5E5E0",
          position: "absolute", left: 0, right: 0, top: "50%", transform: "translateY(-50%)"
        }} />
        <div style={{
          height: 6, borderRadius: 99, background: C.accent,
          position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)",
          width: `${pct}%`, transition: "width 0.1s",
        }} />
        <input
          type="range" min={min} max={max} step={step} value={value}
          onChange={e => onChange(Number(e.target.value))}
          style={{ position: "relative", zIndex: 2, width: "100%", margin: 0 }}
        />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: C.textMuted, marginTop: 4 }}>
        <span>{format(min)}</span><span>{format(max)}</span>
      </div>
    </div>
  );
}

export function CheckboxGroup({ label, options, selected, onChange }) {
  const toggle = val =>
    onChange(selected.includes(val) ? selected.filter(v => v !== val) : [...selected, val]);
  return (
    <div>
      {label && <FieldLabel>{label}</FieldLabel>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {options.map(opt => {
          const active = selected.includes(opt.value);
          return (
            <button type="button" key={opt.value} onClick={() => toggle(opt.value)} style={{
              padding: "8px 13px", borderRadius: 8, fontSize: 13, fontWeight: active ? 600 : 500,
              border: `1px solid ${active ? C.accent : C.surfaceBorder}`,
              background: active ? C.accent : C.surface,
              color: active ? "#FFFFFF" : C.textSub,
              cursor: "pointer", fontFamily: ff, transition: "all 0.15s",
            }}>
              {opt.icon && <span style={{ marginRight: 6 }}>{opt.icon}</span>}
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Divider({ style = {} }) {
  return <div style={{ borderTop: `1px solid ${C.surfaceBorder}`, margin: "16px 0", ...style }} />;
}

export function ProgressBar({ current, total }) {
  const pct = Math.round((current / total) * 100);
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 11, color: C.textMuted }}>
        <span>Step {current} of {total}</span><span style={{ color: C.text, fontWeight: 600 }}>{pct}%</span>
      </div>
      <div style={{ height: 3, background: C.surfaceBorder, borderRadius: 99 }}>
        <div style={{ height: "100%", width: `${pct}%`, background: C.accent, borderRadius: 99, transition: "width 0.35s" }} />
      </div>
    </div>
  );
}

export function ErrorBoundaryFallback({ error }) {
  return (
    <div style={{ padding: 48, textAlign: "center", fontFamily: ff }}>
      <div style={{ fontSize: 15, color: C.danger, fontWeight: 600, marginBottom: 8 }}>Something went wrong</div>
      <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 20 }}>{error?.message}</div>
      <Btn onClick={() => window.location.reload()}>Reload</Btn>
    </div>
  );
}
