import { useState, useRef } from "react";
import { SectionTitle, Card, CardTitle, Btn, C } from "../components/UI";
import {
  clamp,
  getQuoteHistory,
  getTemplates,
  loadFreelancerProfile,
  loadPreferences,
  saveFreelancerProfile,
  savePreferences,
  sanitizeTemplateAnswers,
} from "../utils/calculate";
import { loadCustomConfig, saveCustomConfig, DEFAULT_CUSTOM_CONFIG } from "../data/pricingLoader";

const VALID_CATALOG_BASES = ["blank", "freelancer", "agency", "business", "contractor", "product", "events"];
const VALID_CHARGE_STYLES = ["fixed", "hourly", "quantity", "custom"];

function sanitizeCustomConfig(raw) {
  if (!raw || typeof raw !== "object") return null;
  const sec = raw.sections && typeof raw.sections === "object" ? raw.sections : {};
  return {
    roleName: typeof raw.roleName === "string" ? raw.roleName.slice(0, 60) : "",
    catalogBase: VALID_CATALOG_BASES.includes(raw.catalogBase) ? raw.catalogBase : DEFAULT_CUSTOM_CONFIG.catalogBase,
    chargeStyle: VALID_CHARGE_STYLES.includes(raw.chargeStyle) ? raw.chargeStyle : DEFAULT_CUSTOM_CONFIG.chargeStyle,
    showPackages: !!raw.showPackages,
    showTaxDiscount: raw.showTaxDiscount !== false,
    sections: {
      project: sec.project !== false,
      payment: sec.payment !== false,
      milestones: sec.milestones !== false,
      notes: sec.notes !== false,
      terms: sec.terms !== false,
    },
  };
}

const PROFILE_TEXT_FIELDS = ["name", "company", "email", "phone", "website", "gst"];
const SAFE_RASTER_DATA_URL = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i;

function sanitizeProfile(raw) {
  if (!raw || typeof raw !== "object") return null;
  const clean = { name: "", company: "", email: "", phone: "", website: "", gst: "", logo: null };
  PROFILE_TEXT_FIELDS.forEach(k => {
    if (typeof raw[k] === "string") clean[k] = raw[k];
  });
  if (typeof raw.logo === "string" && SAFE_RASTER_DATA_URL.test(raw.logo)) {
    clean.logo = raw.logo;
  }
  return clean;
}

function sanitizePreferences(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    currency: raw.currency === "USD" ? "USD" : "INR",
    includeGst: !!raw.includeGst,
    advancePct: clamp(raw.advancePct ?? 50, 0, 100),
    validityDays: clamp(raw.validityDays ?? 30, 1, 365),
  };
}

export default function BackupData({ setProfile }) {
  const fileRef = useRef();
  const [status, setStatus] = useState({ type: "", text: "" });

  const history = getQuoteHistory();
  const templates = getTemplates();
  const profile = loadFreelancerProfile();

  const handleExport = () => {
    const payload = {
      app: "DealDraft",
      version: 1,
      exportedAt: new Date().toISOString(),
      profile: loadFreelancerProfile(),
      preferences: loadPreferences(),
      customConfig: loadCustomConfig(),
      templates: getTemplates(),
      history: getQuoteHistory(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dealdraft-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus({ type: "success", text: "Backup file downloaded." });
  };

  const handleImport = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!parsed || typeof parsed !== "object") throw new Error("Invalid backup format.");

        const cleanProfile = sanitizeProfile(parsed.profile);
        if (cleanProfile) {
          saveFreelancerProfile(cleanProfile);
          if (setProfile) setProfile(cleanProfile);
        }
        const cleanPrefs = sanitizePreferences(parsed.preferences);
        if (cleanPrefs) {
          savePreferences(cleanPrefs);
        }
        const cleanCustomCfg = sanitizeCustomConfig(parsed.customConfig);
        if (cleanCustomCfg) {
          saveCustomConfig(cleanCustomCfg);
        }
        if (Array.isArray(parsed.templates)) {
          const cleanTemplates = parsed.templates
            .filter(t => t && typeof t.name === "string" && t.answers)
            .slice(0, 15)
            .map(t => ({
              name: t.name,
              savedAt: typeof t.savedAt === "number" ? t.savedAt : Date.now(),
              answers: sanitizeTemplateAnswers(t.answers),
            }));
          localStorage.setItem("quotegen_templates", JSON.stringify(cleanTemplates));
        }
        if (Array.isArray(parsed.history)) {
          const cleanHistory = parsed.history
            .filter(h => h && typeof h === "object" && typeof h.id === "string" && isFinite(h.total))
            .slice(0, 20)
            .map(h => ({
              ...h,
              answers: h.answers ? { ...sanitizeTemplateAnswers(h.answers), mode: h.answers.mode } : {},
            }));
          localStorage.setItem("quotegen_history", JSON.stringify(cleanHistory));
        }
        setStatus({ type: "success", text: "Backup restored successfully." });
      } catch (err) {
        setStatus({ type: "error", text: err.message || "Could not read backup file." });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div>
      <SectionTitle sub="Export or restore your local profile, templates, and quote history">
        Backup & Data
      </SectionTitle>

      <Card style={{ marginBottom: 14 }}>
        <CardTitle>Local Workspace Summary</CardTitle>
        <div className="grid-2-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
          <div style={{ background: C.base, borderRadius: 8, padding: 12, border: `1px solid ${C.surfaceBorder}` }}>
            <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 4 }}>Profile</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>
              {profile?.company || profile?.name || "Not set"}
            </div>
          </div>
          <div style={{ background: C.base, borderRadius: 8, padding: 12, border: `1px solid ${C.surfaceBorder}` }}>
            <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 4 }}>Saved Templates</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: C.text, fontVariantNumeric: "tabular-nums" }}>
              {templates.length} / 15
            </div>
          </div>
          <div style={{ background: C.base, borderRadius: 8, padding: 12, border: `1px solid ${C.surfaceBorder}` }}>
            <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 4 }}>Quote History</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: C.text, fontVariantNumeric: "tabular-nums" }}>
              {history.length} / 20
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <CardTitle>Export & Restore</CardTitle>
        <div style={{ fontSize: 13, color: C.textSub, lineHeight: 1.55, marginBottom: 16 }}>
          Because DealDraft stores everything locally in your browser, exporting a JSON backup lets you safely move your workspace to another browser or device.
        </div>

        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          style={{ display: "none" }}
          onChange={e => { handleImport(e.target.files[0]); e.target.value = ""; }}
        />

        {status.text && (
          <div style={{
            fontSize: 12.5, marginBottom: 14, padding: "9px 12px", borderRadius: 7,
            color: status.type === "error" ? C.danger : C.success,
            background: status.type === "error" ? C.dangerGlow : C.successGlow,
          }}>
            {status.text}
          </div>
        )}

        <div className="grid-2-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <Btn onClick={handleExport} variant="primary" style={{ width: "100%" }}>
            Download Backup (.json)
          </Btn>
          <Btn onClick={() => fileRef.current.click()} variant="outline" style={{ width: "100%" }}>
            Restore from Backup
          </Btn>
        </div>
      </Card>
    </div>
  );
}
