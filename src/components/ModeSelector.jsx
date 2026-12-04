import { useState } from "react";
import logo from "../quotelogo.png";
import { loadCustomConfig, saveCustomConfig } from "../data/pricingLoader";
import { C, Card, CardTitle, TextInput, ChoiceCard, Toggle, Btn } from "./UI";

const ff = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

const MODES = [
  { id: "freelancer", icon: "🧑‍💻", title: "Freelancer",          desc: "Solo dev, designer, writer",      tags: ["Web Dev", "Design", "Content"] },
  { id: "agency",     icon: "🏢",   title: "Agency / Studio",     desc: "Small team or creative studio",   tags: ["Digital Agency", "Dev Shop"] },
  { id: "business",   icon: "👔",   title: "Consultant",          desc: "Coach, trainer, consultant",      tags: ["Consulting", "Coaching"] },
  { id: "contractor", icon: "🏗",   title: "Contractor",          desc: "Construction, interior, civil",   tags: ["Construction", "Interior"] },
  { id: "product",    icon: "🛒",   title: "Product Seller",      desc: "Physical or digital goods",       tags: ["E-commerce", "Wholesale"] },
  { id: "events",     icon: "🎉",   title: "Events & Photography",desc: "Planners, photo/film, catering",  tags: ["Events", "Photo & Film", "Catering"] },
  { id: "custom",     icon: "✏️",   title: "Custom Workspace",    desc: "Answer 4 quick questions to arrange your own sections & pricing", tags: ["Tailored setup"] },
];

const CATALOG_BASES = [
  { value: "blank",      label: "Custom Line Items Only",      desc: "Clean slate — add your own items, hours, or units", icon: "✏️" },
  { value: "freelancer", label: "Digital & Creative Services", desc: "Start with Web, Mobile, UI/UX & Branding presets",  icon: "🧑‍💻" },
  { value: "business",   label: "Consulting & Coaching",       desc: "Start with Hourly, Workshops, Audits & Retainers",   icon: "👔" },
  { value: "agency",     label: "Agency & Marketing",          desc: "Start with Campaigns, Retainers & Rate Cards",       icon: "🏢" },
  { value: "contractor", label: "Trades & Contracting",        desc: "Start with Construction, Interior & Civil scopes",   icon: "🏗" },
  { value: "product",    label: "Products & Wholesale",        desc: "Start with Physical, Digital & Batch orders",        icon: "🛒" },
  { value: "events",     label: "Events & Photography",        desc: "Start with Event Planning, Photo/Film & Catering",   icon: "🎉" },
];

const CHARGE_STYLES = [
  { value: "fixed",    label: "Fixed Project Price", icon: "🔒" },
  { value: "hourly",   label: "Hourly Rate",         icon: "⏱" },
  { value: "quantity", label: "Per Unit / Quantity", icon: "🔢" },
  { value: "custom",   label: "Mixed / Flexible",    icon: "✏️" },
];

const OPTIONAL_SECTIONS = [
  { id: "project",    label: "Project Scope & Deliverables", sub: "Description, dates, included & excluded lists" },
  { id: "payment",    label: "Payment Terms & UPI QR",       sub: "Advance split, due days, UPI / bank details" },
  { id: "milestones", label: "Milestones / Phases",          sub: "Break payment across project stages" },
  { id: "notes",      label: "Notes & Validity",             sub: "Custom Quote ID, expiry days, cover note" },
  { id: "terms",      label: "Terms & Conditions",           sub: "Editable clauses & approval signature lines" },
];

export default function ModeSelector({ onSelect, initialStep = "pick" }) {
  const [step, setStep] = useState(initialStep); // "pick" | "custom_setup"
  const [selected, setSelected] = useState(initialStep === "custom_setup" ? "custom" : null);
  const [hovering, setHovering] = useState(null);
  const [cfg, setCfg] = useState(() => loadCustomConfig());

  const setField = (k, v) => setCfg(prev => ({ ...prev, [k]: v }));
  const toggleSection = (id) =>
    setCfg(prev => ({
      ...prev,
      sections: { ...prev.sections, [id]: prev.sections?.[id] === false },
    }));

  const handleContinueMode = () => {
    if (!selected) return;
    if (selected === "custom") {
      setStep("custom_setup");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    onSelect(selected);
  };

  const handleFinishCustom = () => {
    saveCustomConfig({
      ...cfg,
      roleName: (cfg.roleName || "").trim(),
    });
    onSelect("custom");
  };

  if (step === "custom_setup") {
    return (
      <div style={{
        minHeight: "100vh", background: C.base,
        fontFamily: ff, padding: "32px 16px 56px",
      }}>
        <div style={{ maxWidth: 680, margin: "0 auto" }}>
          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 11, margin: "0 auto 14px",
              background: "#FFFFFF", border: `1px solid ${C.surfaceBorder}`,
              overflow: "hidden", padding: 4,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <img src={logo} alt="DealDraft" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: C.text, letterSpacing: -0.6, margin: "0 0 6px" }}>
              Set up your custom workspace
            </h1>
            <p style={{ fontSize: 13.5, color: C.textMuted, margin: 0, lineHeight: 1.5 }}>
              Answer 4 quick questions — DealDraft will arrange your steps and pricing screen to fit.
            </p>
          </div>

          {/* Q1: Role / Business Type */}
          <Card style={{ marginBottom: 14 }}>
            <CardTitle>1. What kind of work do you do?</CardTitle>
            <TextInput
              label="Your profession or business label (optional)"
              value={cfg.roleName || ""}
              onChange={v => setField("roleName", v)}
              placeholder="e.g. Photographer, Video Editor, Architect, Tutor, Event Planner"
              hint="Used in your profile header, PDF signature, and Client Portal"
            />
          </Card>

          {/* Q2: Base Pricing Catalog */}
          <Card style={{ marginBottom: 14 }}>
            <CardTitle>2. What should your Pricing screen start with?</CardTitle>
            <div className="choice-grid">
              {CATALOG_BASES.map(opt => (
                <ChoiceCard
                  key={opt.value}
                  option={opt}
                  selected={cfg.catalogBase === opt.value}
                  onClick={() => setField("catalogBase", opt.value)}
                />
              ))}
            </div>
          </Card>

          {/* Q3: Default Charge Style */}
          <Card style={{ marginBottom: 14 }}>
            <CardTitle>3. How do you usually charge?</CardTitle>
            <div className="choice-grid">
              {CHARGE_STYLES.map(opt => (
                <ChoiceCard
                  key={opt.value}
                  option={opt}
                  selected={cfg.chargeStyle === opt.value}
                  onClick={() => setField("chargeStyle", opt.value)}
                />
              ))}
            </div>
          </Card>

          {/* Q4: Sections & Options */}
          <Card style={{ marginBottom: 18 }}>
            <CardTitle>4. Choose which sections appear in your quote flow</CardTitle>
            <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 12 }}>
              Profile, Client Info, Pricing, and Preview & Export are always included. Toggle the rest on or off:
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {OPTIONAL_SECTIONS.map(sec => (
                <Toggle
                  key={sec.id}
                  label={sec.label}
                  sublabel={sec.sub}
                  checked={cfg.sections?.[sec.id] !== false}
                  onChange={() => toggleSection(sec.id)}
                />
              ))}
              <Toggle
                label="Show GST (18%) & Discount options"
                sublabel="Turn off if you only quote flat net prices"
                checked={cfg.showTaxDiscount !== false}
                onChange={v => setField("showTaxDiscount", v)}
              />
              <Toggle
                label="Show 3-tier Package Comparison on PDF"
                sublabel="Displays Basic / Standard / Premium comparison boxes on Preview & PDF"
                checked={!!cfg.showPackages}
                onChange={v => setField("showPackages", v)}
              />
            </div>
          </Card>

          {/* Actions */}
          <div style={{ display: "flex", gap: 10, justifyContent: "space-between" }}>
            <Btn onClick={() => setStep("pick")} variant="ghost">
              ← Back
            </Btn>
            <Btn onClick={handleFinishCustom} variant="primary" style={{ flex: 1 }}>
              Build My Workspace →
            </Btn>
          </div>
        </div>
      </div>
    );
  }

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
                gridColumn: m.id === "custom" ? "1 / -1" : "auto",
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
        onClick={handleContinueMode}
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
        {selected === "custom"
          ? "Customize Workspace →"
          : selected
            ? `Continue as ${MODES.find(m => m.id === selected)?.title} →`
            : "Select a profile to continue"}
      </button>

      <div style={{ marginTop: 12, fontSize: 11.5, color: C.textMuted }}>
        You can switch workspace mode anytime from the top bar or menu
      </div>
    </div>
  );
}
