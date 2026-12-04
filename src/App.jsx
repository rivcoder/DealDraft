import { useState, useEffect, Component } from "react";
import { loadFreelancerProfile, loadPreferences, getPIN, isPinResetPending, calculateQuote, fmt } from "./utils/calculate";
import { MODE_LABELS, MODE_ICONS, findModeForService, getDefaultServiceForMode, getNavForMode, getPricingForMode, loadCustomConfig } from "./data/pricingLoader";
import { ErrorBoundaryFallback, C } from "./components/UI";
import logo from "./quotelogo.png";
import "./responsive.css";

import ClientPortal from "./components/ClientPortal";
import Splash from "./components/Splash";
import ModeSelector from "./components/ModeSelector";
import { CreatePIN, EnterPIN } from "./components/PINScreen";

import FreelancerProfile from "./sections/FreelancerProfile";
import Preferences from "./sections/Preferences";
import ClientInfo from "./sections/ClientInfo";
import ProjectDetails from "./sections/ProjectDetails";
import PricingSection from "./sections/PricingSection";
import PaymentTerms from "./sections/PaymentTerms";
import Milestones from "./sections/Milestones";
import QuoteNotes from "./sections/QuoteNotes";
import TermsConditions from "./sections/TermsConditions";
import PreviewExport from "./sections/PreviewExport";
import Templates from "./sections/Templates";
import QuoteHistory from "./components/QuoteHistory";
import BackupData from "./sections/BackupData";

class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(e) { return { hasError: true, error: e }; }
  render() { return this.state.hasError ? <ErrorBoundaryFallback error={this.state.error} /> : this.props.children; }
}

const GROUPS = [
  { id: "setup",  label: "Setup"  },
  { id: "quote",  label: "Build"  },
  { id: "export", label: "Export" },
  { id: "tools",  label: "Tools"  },
];

const DEFAULT_ANSWERS = {
  service: null, baseType: null, pages: null,
  revisions: "2", timeline: "standard", consultingHours: 1,
  customBasePrices: {}, customAddonPrices: {}, customTiers: {},
  currency: "INR", discount: false, discountPct: 0,
  includeGst: false, advancePct: 50, validityDays: 30,
  lineItems: [], milestones: [], platforms: [], paymentMethods: [],
};

const MODE_KEY = "quotegen_mode";
const ff = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

function buildInitialAnswers(targetMode) {
  const m = targetMode || "freelancer";
  const prefs = loadPreferences();
  const customCfg = m === "custom" ? loadCustomConfig() : null;
  const starterItems = customCfg && customCfg.catalogBase === "blank"
    ? [{ type: customCfg.chargeStyle || "fixed", description: "", amount: "" }]
    : [];
  return {
    ...DEFAULT_ANSWERS,
    currency: prefs.currency || "INR",
    includeGst: customCfg && customCfg.showTaxDiscount === false ? false : !!prefs.includeGst,
    advancePct: prefs.advancePct ?? 50,
    validityDays: prefs.validityDays ?? 30,
    lineItems: starterItems,
    mode: m,
    service: getDefaultServiceForMode(m),
  };
}

function LiveSummaryRail({ quote, currency, setActive, showPayment = true }) {
  if (!quote) {
    return (
      <div style={{
        background: C.surface, border: `1px solid ${C.surfaceBorder}`,
        borderRadius: 10, padding: "18px 20px",
      }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 8 }}>
          Live Estimate
        </div>
        <div style={{ fontSize: 13, color: C.textMuted, lineHeight: 1.5, marginBottom: 14 }}>
          Choose a service in Pricing to see your live quote breakdown here.
        </div>
        <button type="button" onClick={() => setActive("pricing")} style={{
          width: "100%", padding: "9px 12px", borderRadius: 8,
          border: `1px solid ${C.surfaceBorderHover}`, background: C.surfaceHigh,
          color: C.text, fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: ff,
        }}>
          Open Pricing
        </button>
      </div>
    );
  }

  return (
    <div style={{
      background: C.surface, border: `1px solid ${C.surfaceBorder}`,
      borderRadius: 10, padding: "18px 20px",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.6 }}>
          Live Estimate
        </span>
        <span style={{
          fontSize: 11, fontWeight: 600, color: C.textSub,
          background: C.surfaceHigh, padding: "2px 7px", borderRadius: 5,
        }}>
          {currency}
        </span>
      </div>

      <div style={{ fontSize: 28, fontWeight: 800, color: C.text, letterSpacing: -0.8, fontVariantNumeric: "tabular-nums", marginBottom: 4 }}>
        {fmt(quote.total, currency)}
      </div>
      <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 14 }}>
        {quote.serviceLabel} · {quote.baseTypeLabel}
      </div>

      <div style={{ borderTop: `1px solid ${C.surfaceBorder}`, paddingTop: 10, display: "flex", flexDirection: "column", gap: 6, fontSize: 12.5 }}>
        {quote.basePrice > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", color: C.textSub }}>
            <span>Base</span>
            <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 500 }}>{fmt(quote.basePrice, currency)}</span>
          </div>
        )}
        {quote.pagesCost > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", color: C.textSub }}>
            <span>Pages</span>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>+{fmt(quote.pagesCost, currency)}</span>
          </div>
        )}
        {quote.selectedAddons.length > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", color: C.textSub }}>
            <span>Add-ons ({quote.selectedAddons.length})</span>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>
              +{fmt(quote.selectedAddons.reduce((s, a) => s + a.cost, 0), currency)}
            </span>
          </div>
        )}
        {quote.lineItemTotal > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", color: C.textSub }}>
            <span>Line items</span>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>+{fmt(quote.lineItemTotal, currency)}</span>
          </div>
        )}
        {quote.discount > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", color: C.success }}>
            <span>Discount ({quote.discountPct}%)</span>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>−{fmt(quote.discount, currency)}</span>
          </div>
        )}
        {quote.gst > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", color: C.textSub }}>
            <span>GST (18%)</span>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>+{fmt(quote.gst, currency)}</span>
          </div>
        )}
      </div>

      {showPayment && (
        <div style={{
          marginTop: 12, paddingTop: 10, borderTop: `1px solid ${C.surfaceBorder}`,
          display: "flex", justifyContent: "space-between", fontSize: 12, color: C.textMuted,
        }}>
          <span>Advance ({quote.advancePct}%)</span>
          <span style={{ fontWeight: 600, color: C.text, fontVariantNumeric: "tabular-nums" }}>{fmt(quote.advanceAmount, currency)}</span>
        </div>
      )}

      <button type="button" onClick={() => setActive("preview")} style={{
        marginTop: 14, width: "100%", padding: "10px 12px", borderRadius: 8,
        border: "none", background: C.accent, color: "#FFFFFF",
        fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: ff,
      }}>
        Preview & Export →
      </button>
    </div>
  );
}

export default function App() {
  if (window.location.hash.length > 1) return <ClientPortal />;

  const savedMode = localStorage.getItem(MODE_KEY);

  const [screen,  setScreen]  = useState("splash");
  const [mode,    setMode]    = useState(savedMode || null);
  const [active,  setActive]  = useState("profile");
  const [answers, setAnswers] = useState(() => buildInitialAnswers(savedMode));
  const [profile, setProfile] = useState(() => loadFreelancerProfile());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState({ setup: true, quote: true, export: true, tools: false });

  const toggleGroup = (groupId) => {
    setOpenGroups(prev => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && sidebarOpen) setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarOpen]);

  const handleSplashDone = () => {
    if (isPinResetPending()) { setScreen("pin_reset"); return; }
    if (getPIN())            { setScreen("pin_enter"); return; }
    if (!savedMode)          { setScreen("pin_create"); return; }
    setScreen("app");
  };
  const handlePINDone    = () => { if (!savedMode) setScreen("mode"); else setScreen("app"); };
  const handleModeSelect = (m) => {
    localStorage.setItem(MODE_KEY, m);
    setMode(m);
    setAnswers(buildInitialAnswers(m));
    setScreen("app");
  };
  const handleCustomUpdate = () => {
    localStorage.setItem(MODE_KEY, "custom");
    setMode("custom");
    const cfg = loadCustomConfig();
    const pricing = getPricingForMode("custom");
    setAnswers(prev => {
      const validSvc = prev.service && pricing.SERVICES?.[prev.service]
        ? prev.service
        : getDefaultServiceForMode("custom");
      const nextItems = cfg.catalogBase === "blank" && (!prev.lineItems || prev.lineItems.length === 0)
        ? [{ type: cfg.chargeStyle || "fixed", description: "", amount: "" }]
        : (prev.lineItems || []);
      return {
        ...prev,
        mode: "custom",
        service: validSvc,
        baseType: validSvc === prev.service ? prev.baseType : null,
        lineItems: nextItems,
        ...(cfg.showTaxDiscount === false ? { includeGst: false, discountPct: 0 } : {}),
      };
    });
    setScreen("app");
  };
  const handleNewQuote = () => {
    setAnswers(buildInitialAnswers(mode));
    setActive("client");
    setSidebarOpen(false);
  };
  const handleLoadTemplate = (ta) => {
    const nm = ta.mode || findModeForService(ta.service) || mode;
    if (nm && nm !== mode) { localStorage.setItem(MODE_KEY, nm); setMode(nm); }
    setAnswers({ ...DEFAULT_ANSWERS, ...ta, mode: nm }); setActive("pricing");
  };
  const handleLoadHistory = (itemOrAnswers) => {
    const ta = itemOrAnswers?.answers || itemOrAnswers || {};
    if (!ta.currency && itemOrAnswers?.currency) ta.currency = itemOrAnswers.currency;
    const nm = ta.mode || findModeForService(ta.service) || mode;
    if (nm && nm !== mode) { localStorage.setItem(MODE_KEY, nm); setMode(nm); }
    setAnswers({ ...DEFAULT_ANSWERS, ...ta, mode: nm || mode });
    setActive("preview");
  };

  const renderSection = (sectionId = active) => {
    switch (sectionId) {
      case "profile":     return <FreelancerProfile profile={profile} setProfile={setProfile} mode={answers.mode || mode} />;
      case "preferences": return <Preferences answers={answers} setAnswers={setAnswers} />;
      case "client":      return <ClientInfo answers={answers} setAnswers={setAnswers} />;
      case "project":     return <ProjectDetails answers={answers} setAnswers={setAnswers} />;
      case "pricing":     return <PricingSection answers={answers} setAnswers={setAnswers} mode={mode} />;
      case "payment":     return <PaymentTerms answers={answers} setAnswers={setAnswers} />;
      case "milestones":  return <Milestones answers={answers} setAnswers={setAnswers} />;
      case "notes":       return <QuoteNotes answers={answers} setAnswers={setAnswers} />;
      case "terms":       return <TermsConditions answers={answers} setAnswers={setAnswers} profile={profile} />;
      case "preview":     return <PreviewExport answers={answers} setAnswers={setAnswers} profile={profile} onNew={handleNewQuote} setActive={setActive} />;
      case "templates":   return <Templates answers={answers} setAnswers={setAnswers} onLoad={handleLoadTemplate} />;
      case "history":     return <QuoteHistory onClose={() => setActive("client")} onLoadQuote={handleLoadHistory} />;
      case "backup":      return <BackupData setProfile={setProfile} />;
      default: return null;
    }
  };

  if (screen === "splash")       return <Splash onDone={handleSplashDone} />;
  if (screen === "pin_create")   return <CreatePIN onDone={handlePINDone} />;
  if (screen === "pin_reset")    return <CreatePIN requireSetup onDone={handlePINDone} />;
  if (screen === "pin_enter")    return <EnterPIN onSuccess={handlePINDone} onVerifiedReset={() => setScreen("pin_reset")} />;
  if (screen === "mode")         return <ModeSelector onSelect={handleModeSelect} />;
  if (screen === "custom_setup") return <ModeSelector initialStep="custom_setup" onSelect={mode === "custom" ? handleCustomUpdate : handleModeSelect} />;

  const NAV         = getNavForMode(answers.mode || mode);
  const UTILITY_IDS = ["preferences", "templates", "history", "backup"];
  const QUOTE_STEPS = NAV.filter(n => !UTILITY_IDS.includes(n.id));
  const resolvedActive = NAV.some(n => n.id === active) ? active : "client";
  const activeIndex = QUOTE_STEPS.findIndex(n => n.id === resolvedActive);
  const isUtility   = activeIndex === -1;
  const prevNav     = activeIndex > 0 ? QUOTE_STEPS[activeIndex - 1] : null;
  const nextNav     = !isUtility && activeIndex < QUOTE_STEPS.length - 1 ? QUOTE_STEPS[activeIndex + 1] : null;
  const customCfg   = (answers.mode || mode) === "custom" ? loadCustomConfig() : null;
  const modeLabel   = customCfg?.roleName || MODE_LABELS[mode] || "Freelancer";
  const modeIcon    = MODE_ICONS[mode]  || "🧑‍💻";
  const currency    = answers.currency || "INR";
  const liveQuote   = calculateQuote({ ...answers, mode: answers.mode || mode || "freelancer" });
  const showRail    = QUOTE_STEPS.some(n => n.id === resolvedActive) && resolvedActive !== "preview";

  const selectSection = (id) => {
    const found = NAV.find(n => n.id === id);
    if (found && !openGroups[found.group]) {
      setOpenGroups(prev => ({ ...prev, [found.group]: true }));
    }
    setActive(id);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goStep = (idx) => {
    if (idx >= 0 && idx < QUOTE_STEPS.length) {
      selectSection(QUOTE_STEPS[idx].id);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: C.base,
      fontFamily: ff,
      overflowX: "clip",
    }}>
      {/* Backdrop when side navbar panel is open */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(17, 17, 19, 0.35)",
            backdropFilter: "blur(2px)",
            WebkitBackdropFilter: "blur(2px)",
            zIndex: 90,
          }}
        />
      )}

      {/* ─── Side Navbar Panel (Closed by default, opens on toggle) ──────────── */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`} style={{
        background: C.surface,
        borderRight: `1px solid ${C.surfaceBorder}`,
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
      }}>
        {/* Brand + Close */}
        <div style={{ padding: "16px 16px 14px", borderBottom: `1px solid ${C.surfaceBorder}` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 30, height: 30, borderRadius: 7,
                background: "#FFFFFF", border: `1px solid ${C.surfaceBorder}`,
                overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center",
                padding: 2,
              }}>
                <img src={logo} alt="DealDraft" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.text, letterSpacing: -0.3 }}>DealDraft</div>
                <div style={{ fontSize: 10, color: C.textMuted, letterSpacing: 0.4 }}>QUOTE WORKSPACE</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
              style={{
                background: "transparent", border: `1px solid ${C.surfaceBorder}`,
                borderRadius: 6, width: 28, height: 28, cursor: "pointer",
                color: C.textSub, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              ✕
            </button>
          </div>

          {/* Mode Switcher */}
          <button type="button" onClick={() => { setScreen("mode"); setSidebarOpen(false); }} style={{
            width: "100%", padding: "8px 10px", borderRadius: 8,
            border: `1px solid ${C.surfaceBorder}`, background: C.surfaceHigh,
            cursor: "pointer", fontFamily: ff, display: "flex",
            alignItems: "center", justifyContent: "space-between",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <span style={{ fontSize: 14 }}>{modeIcon}</span>
              <span style={{ fontSize: 12.5, color: C.text, fontWeight: 600 }}>{modeLabel}</span>
            </div>
            <span style={{ fontSize: 11, color: C.textMuted }}>Switch</span>
          </button>

          {mode === "custom" && (
            <button
              type="button"
              onClick={() => { setScreen("custom_setup"); setSidebarOpen(false); }}
              style={{
                marginTop: 8, width: "100%", padding: "7px 10px", borderRadius: 7,
                border: `1px solid ${C.surfaceBorder}`, background: C.surface,
                color: C.textSub, fontSize: 12, fontWeight: 600,
                cursor: "pointer", fontFamily: ff,
              }}
            >
              ⚙ Customize Sections & Pricing
            </button>
          )}
        </div>

        {/* New Quote CTA */}
        <div style={{ padding: "12px 14px 4px" }}>
          <button type="button" onClick={handleNewQuote} style={{
            width: "100%", padding: "9px 12px", borderRadius: 8,
            border: "none", background: C.accent,
            color: "#FFFFFF", fontSize: 13, fontWeight: 600,
            cursor: "pointer", fontFamily: ff,
          }}>
            + New Quote
          </button>
        </div>

        {/* Collapsible Section Dropdowns */}
        <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto" }}>
          {GROUPS.map(group => {
            const items = NAV.filter(n => n.group === group.id);
            const isOpen = !!openGroups[group.id];
            const hasActive = items.some(i => i.id === active);
            return (
              <div key={group.id} style={{ marginBottom: 8 }}>
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={isOpen}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "7px 10px", borderRadius: 7, border: "none",
                    background: hasActive && !isOpen ? C.surfaceHigh : "transparent",
                    cursor: "pointer", fontFamily: ff,
                  }}
                >
                  <span style={{
                    fontSize: 11, fontWeight: 700, color: hasActive ? C.text : C.textMuted,
                    textTransform: "uppercase", letterSpacing: 0.9,
                  }}>
                    {group.label}
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 10.5, color: C.textMuted, fontVariantNumeric: "tabular-nums" }}>
                      {items.length}
                    </span>
                    <svg
                      width="10" height="6" viewBox="0 0 10 6" fill="none"
                      style={{
                        transform: isOpen ? "rotate(0deg)" : "rotate(-90deg)",
                        transition: "transform 0.15s",
                      }}
                    >
                      <path d="M1 1l4 4 4-4" stroke={C.textMuted} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                </button>

                {isOpen && (
                  <div style={{ paddingLeft: 6, marginTop: 2, display: "flex", flexDirection: "column", gap: 2 }}>
                    {items.map(item => {
                      const isActive = active === item.id;
                      return (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => selectSection(item.id)}
                          style={{
                            width: "100%", display: "flex", alignItems: "center", gap: 9,
                            padding: "8px 10px", borderRadius: 7, border: "none",
                            background: isActive ? C.surfaceHigh : "transparent",
                            color: isActive ? C.text : C.textSub,
                            fontSize: 13, fontWeight: isActive ? 600 : 400,
                            cursor: "pointer", fontFamily: ff, textAlign: "left",
                          }}
                        >
                          <span style={{ fontSize: 12, color: isActive ? C.text : C.textMuted, width: 14, flexShrink: 0 }}>
                            {item.icon}
                          </span>
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom lock */}
        <div style={{ padding: "12px 14px 16px", borderTop: `1px solid ${C.surfaceBorder}` }}>
          <button type="button" onClick={() => { setScreen(getPIN() ? "pin_enter" : "pin_create"); setSidebarOpen(false); }} style={{
            width: "100%", padding: "8px 0", borderRadius: 8,
            border: `1px solid ${C.surfaceBorder}`, background: C.surface,
            color: C.textSub, fontSize: 12, fontWeight: 500,
            cursor: "pointer", fontFamily: ff,
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
          }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            Lock App
          </button>
        </div>
      </aside>

      {/* ─── Sticky Topbar ───────────────────────────────────────────────────── */}
      <header className="topbar" style={{
        padding: "0 24px", height: 56,
        background: "rgba(255, 255, 255, 0.94)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        borderBottom: `1px solid ${C.surfaceBorder}`,
        position: "sticky", top: 0, zIndex: 30,
        display: "flex", alignItems: "center",
      }}>
        <div style={{
          maxWidth: 1140, width: "100%", margin: "0 auto",
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation panel"
              style={{
                background: C.surface,
                border: `1px solid ${C.surfaceBorder}`,
                borderRadius: 7,
                color: C.text,
                cursor: "pointer",
                width: 34, height: 34,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="3" y1="7" x2="21" y2="7" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="17" x2="21" y2="17" />
              </svg>
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 7,
                background: "#FFFFFF", border: `1px solid ${C.surfaceBorder}`,
                overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center",
                padding: 2,
              }}>
                <img src={logo} alt="DealDraft" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              </div>
              <span style={{ fontSize: 15, fontWeight: 700, color: C.text, letterSpacing: -0.3 }}>DealDraft</span>
            </div>

            <button
              type="button"
              className="topbar-mode-pill"
              onClick={() => setScreen("mode")}
              title="Switch profile mode"
              style={{
                display: "inline-flex", alignItems: "center", gap: 5,
                background: C.surfaceHigh, border: `1px solid ${C.surfaceBorder}`,
                borderRadius: 6, padding: "4px 8px",
                fontSize: 11.5, fontWeight: 500, color: C.textSub,
                cursor: "pointer", fontFamily: ff, flexShrink: 0,
              }}
            >
              <span>{modeIcon}</span>
              <span>{modeLabel}</span>
            </button>

            {answers.projectName && (
              <span className="topbar-project-badge" style={{
                fontSize: 12, color: C.textMuted,
                background: C.base, padding: "3px 9px",
                borderRadius: 6, border: `1px solid ${C.surfaceBorder}`,
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 220,
              }}>
                {answers.projectName}{answers.clientName ? ` — ${answers.clientName}` : ""}
              </span>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            {liveQuote && (
              <button
                type="button"
                className="topbar-total-pill"
                onClick={() => setActive("preview")}
                style={{
                  background: C.surfaceHigh, border: `1px solid ${C.surfaceBorder}`,
                  borderRadius: 7, padding: "5px 10px",
                  fontSize: 12.5, fontWeight: 700, color: C.text,
                  fontVariantNumeric: "tabular-nums", cursor: "pointer", fontFamily: ff,
                }}
              >
                {fmt(liveQuote.total, currency)}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ─── Main Workspace (Centered Form + Live Estimate, No Left Rail) ───── */}
      <main className="content-inner" style={{
        maxWidth: 1140, width: "100%",
        margin: "0 auto",
        padding: "28px 24px 72px",
      }}>
        <div className={`workspace-grid ${showRail ? "" : "no-rail"}`}>
          {/* Center Form / Section Column */}
          <div style={{ minWidth: 0 }}>
            <ErrorBoundary>
              {renderSection(resolvedActive)}
            </ErrorBoundary>

            {/* Desktop Left/Right Previous & Next Bar */}
            <div className="desktop-step-footer">
              {isUtility ? (
                <>
                  <button
                    type="button"
                    onClick={() => selectSection("client")}
                    style={{
                      padding: "9px 14px", borderRadius: 8,
                      border: `1px solid ${C.surfaceBorder}`, background: C.surface,
                      color: C.textSub, fontSize: 13, fontWeight: 600,
                      cursor: "pointer", fontFamily: ff,
                    }}
                  >
                    ← Back to Quote
                  </button>
                  <div />
                  <div />
                </>
              ) : (
                <>
                  {prevNav ? (
                    <button
                      type="button"
                      onClick={() => goStep(activeIndex - 1)}
                      style={{
                        padding: "9px 14px", borderRadius: 8,
                        border: `1px solid ${C.surfaceBorder}`, background: C.surface,
                        color: C.textSub, fontSize: 13, fontWeight: 600,
                        cursor: "pointer", fontFamily: ff,
                      }}
                    >
                      ← {prevNav.label}
                    </button>
                  ) : <div />}

                  <span style={{ fontSize: 12, color: C.textMuted, fontVariantNumeric: "tabular-nums" }}>
                    {activeIndex + 1} / {QUOTE_STEPS.length}
                  </span>

                  {nextNav ? (
                    <button
                      type="button"
                      onClick={() => goStep(activeIndex + 1)}
                      style={{
                        padding: "9px 16px", borderRadius: 8,
                        border: "none", background: C.accent,
                        color: "#FFFFFF", fontSize: 13, fontWeight: 600,
                        cursor: "pointer", fontFamily: ff,
                      }}
                    >
                      {nextNav.label} →
                    </button>
                  ) : <div />}
                </>
              )}
            </div>
          </div>

          {/* Desktop Right Sticky Live Estimate */}
          {showRail && (
            <aside className="desktop-summary-rail">
              <LiveSummaryRail
                quote={liveQuote}
                currency={currency}
                setActive={setActive}
                showPayment={customCfg ? customCfg.sections?.payment !== false : true}
              />
            </aside>
          )}
        </div>
      </main>

      {/* ─── Sticky Bottom Bar on Mobile ─────────────────────────────────────── */}
      <div className="mobile-bottom-bar" style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 30,
        background: "rgba(255, 255, 255, 0.96)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        borderTop: `1px solid ${C.surfaceBorder}`,
        padding: "10px 14px",
        alignItems: "center", justifyContent: "space-between", gap: 10,
      }}>
        {isUtility ? (
          <>
            <button
              type="button"
              onClick={() => selectSection("client")}
              style={{
                padding: "9px 14px", borderRadius: 8,
                border: `1px solid ${C.surfaceBorder}`, background: C.surface,
                color: C.textSub, fontSize: 13, fontWeight: 600,
                cursor: "pointer", fontFamily: ff,
              }}
            >
              ← Back to Quote
            </button>
            {liveQuote && (
              <div style={{ fontSize: 13, fontWeight: 700, color: C.text, fontVariantNumeric: "tabular-nums" }}>
                {fmt(liveQuote.total, currency)}
              </div>
            )}
            <button
              type="button"
              onClick={() => selectSection("preview")}
              style={{
                padding: "9px 14px", borderRadius: 8,
                border: "none", background: C.accent,
                color: "#FFFFFF", fontSize: 13, fontWeight: 600,
                cursor: "pointer", fontFamily: ff,
              }}
            >
              Preview →
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => goStep(activeIndex - 1)}
              disabled={activeIndex <= 0}
              style={{
                padding: "9px 14px", borderRadius: 8,
                border: `1px solid ${C.surfaceBorder}`, background: C.surface,
                color: C.textSub, fontSize: 13, fontWeight: 600,
                cursor: activeIndex <= 0 ? "not-allowed" : "pointer",
                opacity: activeIndex <= 0 ? 0.4 : 1, fontFamily: ff,
              }}
            >
              ← Back
            </button>

            <div style={{ textAlign: "center", minWidth: 0 }}>
              <div style={{ fontSize: 11, color: C.textMuted }}>
                {activeIndex + 1} / {QUOTE_STEPS.length}
              </div>
              {liveQuote && (
                <div style={{ fontSize: 13, fontWeight: 700, color: C.text, fontVariantNumeric: "tabular-nums" }}>
                  {fmt(liveQuote.total, currency)}
                </div>
              )}
            </div>

            {nextNav ? (
              <button
                type="button"
                onClick={() => goStep(activeIndex + 1)}
                style={{
                  padding: "9px 16px", borderRadius: 8,
                  border: "none", background: C.accent,
                  color: "#FFFFFF", fontSize: 13, fontWeight: 600,
                  cursor: "pointer", fontFamily: ff,
                }}
              >
                Next →
              </button>
            ) : <div style={{ width: 72 }} />}
          </>
        )}
      </div>
    </div>
  );
}
