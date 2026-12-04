import { useState, useEffect } from "react";
import { fmt } from "../utils/calculate";
import { extractUpiId, buildUpiUri, generateQrSvg } from "../utils/qr";
import logo from "../quotelogo.png";
import { C } from "./UI";

function decodeQuoteFromURL() {
  try {
    const hash = window.location.hash.slice(1);
    if (!hash) return null;
    return JSON.parse(decodeURIComponent(atob(hash)));
  } catch { return null; }
}

function getPortalStatus(id) {
  try { return JSON.parse(localStorage.getItem(`portal_${id}`) || "null"); } catch { return null; }
}
function setPortalStatus(id, status, note) {
  try { localStorage.setItem(`portal_${id}`, JSON.stringify({ status, note, timestamp: new Date().toISOString() })); } catch {}
}

function Row({ label, value }) {
  if (!value) return null;
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: `1px solid ${C.surfaceBorder}`, fontSize: 13 }}>
      <span style={{ color: C.textSub }}>{label}</span>
      <span style={{ color: C.text, fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>{value}</span>
    </div>
  );
}

export default function ClientPortal() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [status, setStatus] = useState(null);
  const [note, setNote] = useState("");
  const [showNote, setShowNote] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const decoded = decodeQuoteFromURL();
    if (!decoded) { setError(true); return; }
    setData(decoded);
    const existing = getPortalStatus(decoded.answers?.quoteId);
    if (existing) { setStatus(existing.status); setNote(existing.note || ""); setSubmitted(true); }
  }, []);

  const finalSubmit = (decision, clientNote) => {
    setPortalStatus(data.answers?.quoteId, decision, clientNote);
    setStatus(decision); setSubmitted(true); setShowNote(false);
  };

  if (error) return (
    <div style={center}>
      <div style={logoBadge}>
        <img src={logo} alt="DealDraft" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
      </div>
      <div style={{ fontSize: 16, fontWeight: 600, color: C.danger, marginBottom: 6 }}>Invalid quote link</div>
      <div style={{ fontSize: 13, color: C.textMuted, textAlign: "center" }}>This link appears broken or expired. Ask your provider to resend it.</div>
    </div>
  );

  if (!data) return <div style={center}><div style={{ fontSize: 13, color: C.textMuted }}>Loading...</div></div>;

  const answers = data.answers || {};
  const quote = data.quote || {};
  const profile = data.profile || null;
  const currency = data.currency || answers.currency || "INR";
  const customMeta = data.customMeta || null;
  const showPackages = customMeta ? !!customMeta.showPackages : true;
  const showPayment = customMeta ? customMeta.showPayment !== false : true;

  const mode = answers?.mode || "freelancer";
  const MODE_PORTAL_LABELS = {
    freelancer: { role: "Freelancer / Developer", projectSection: "Project Details", includedLabel: "Included Scope", deliverablesLabel: "Deliverables", addonsSection: "Included Features & Add-ons" },
    business: { role: "Consultant / Advisory Firm", projectSection: "Engagement & Scope Details", includedLabel: "Included Services & Scope", deliverablesLabel: "Key Deliverables & Reports", addonsSection: "Included Services & Support" },
    consultant: { role: "Consultant / Advisory Firm", projectSection: "Engagement & Scope Details", includedLabel: "Included Services & Scope", deliverablesLabel: "Key Deliverables & Reports", addonsSection: "Included Services & Support" },
    contractor: { role: "Contractor / Trade Firm", projectSection: "Work & Site Scope Details", includedLabel: "Included Work & Tasks", deliverablesLabel: "Handover & Certificates", addonsSection: "Included Scope & Extras" },
    product: { role: "Store / Supplier", projectSection: "Order Details", includedLabel: "Product Batch & Specs", deliverablesLabel: "Physical Shipments", addonsSection: "Included Add-ons & Packaging" },
    events: { role: "Event / Studio Team", projectSection: "Event & Venue Details", includedLabel: "Included Coverage & Setup", deliverablesLabel: "Event Deliverables", addonsSection: "Included Event & Crew Add-ons" },
    agency: { role: "Agency / Studio", projectSection: "Campaign & SOW Details", includedLabel: "Campaign Scope Included", deliverablesLabel: "Campaign Assets & Deliverables", addonsSection: "Included Services & Deliverables" },
    custom: { role: customMeta?.customRole || "Provider / Business", projectSection: "Project Details", includedLabel: "Included Scope", deliverablesLabel: "Deliverables", addonsSection: "Included Add-ons" },
  };
  const portalLabels = MODE_PORTAL_LABELS[mode] || MODE_PORTAL_LABELS.freelancer;

  const freelancer = profile?.company || profile?.name || answers.freelancerName || portalLabels.role;
  const freelancerEmail = profile?.email || answers.freelancerEmail || "";
  const upiId = extractUpiId(answers.paymentDetails || "");
  const upiUri = upiId ? buildUpiUri({
    upiId,
    name: freelancer,
    amount: quote.advanceAmount > 0 ? quote.advanceAmount : quote.total,
    note: answers.quoteId ? `Quote ${answers.quoteId}` : "Quote Payment",
  }) : null;
  const upiQrDataUrl = upiUri
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(generateQrSvg(upiUri, 96))}`
    : null;

  if (submitted) return (
    <div style={center}>
      <div style={logoBadge}>
        <img src={logo} alt="DealDraft" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
      </div>
      <div style={{
        width: 48, height: 48, borderRadius: "50%", marginBottom: 16,
        background: status === "accepted" ? C.successGlow : C.dangerGlow,
        border: `1px solid ${status === "accepted" ? C.success : C.danger}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 20, color: status === "accepted" ? C.success : C.danger
      }}>
        {status === "accepted" ? "✓" : "✕"}
      </div>
      <div style={{ fontSize: 18, fontWeight: 700, color: C.text, marginBottom: 6 }}>
        {status === "accepted" ? "Quote accepted" : "Quote declined"}
      </div>
      <div style={{ fontSize: 13, color: C.textSub, textAlign: "center", lineHeight: 1.6, maxWidth: 340, marginBottom: 16 }}>
        {status === "accepted"
          ? `Your acceptance has been recorded. ${freelancer} will be in touch shortly.`
          : `Your feedback has been recorded. ${freelancer} will reach out to discuss.`
        }
      </div>
      {note && (
        <div style={{ background: C.surface, border: `1px solid ${C.surfaceBorder}`, borderRadius: 8, padding: "12px 14px", fontSize: 13, color: C.textSub, maxWidth: 340, width: "100%" }}>
          <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.4 }}>Your note</div>
          {note}
        </div>
      )}
      {freelancerEmail && (
        <div style={{ marginTop: 20, fontSize: 12, color: C.textMuted }}>
          Questions? <a href={`mailto:${freelancerEmail}`} style={{ color: C.text, fontWeight: 600 }}>{freelancerEmail}</a>
        </div>
      )}
    </div>
  );

  return (
    <div style={{ background: C.base, minHeight: "100vh", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", color: C.text }}>

      {/* Header */}
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.surfaceBorder}`, padding: "14px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {profile?.logo
            ? <img src={profile.logo} alt="logo" style={{ width: 30, height: 30, objectFit: "contain", borderRadius: 6 }} />
            : (
              <div style={{ width: 30, height: 30, borderRadius: 7, background: "#FFFFFF", border: `1px solid ${C.surfaceBorder}`, overflow: "hidden", padding: 2, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <img src={logo} alt="DealDraft" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              </div>
            )
          }
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{freelancer}</div>
            {freelancerEmail && <div style={{ fontSize: 11, color: C.textMuted }}>{freelancerEmail}</div>}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 11, color: C.textMuted }}>Quote ID</div>
          <div style={{ fontSize: 12, fontWeight: 600, color: C.text, fontVariantNumeric: "tabular-nums" }}>{answers.quoteId}</div>
        </div>
      </div>

      <div style={{ maxWidth: 740, margin: "0 auto", padding: "28px 16px 48px" }}>

        {/* Hero */}
        <div style={{ background: C.surface, border: `1px solid ${C.surfaceBorder}`, borderRadius: 12, padding: "28px 20px", marginBottom: 16, textAlign: "center" }}>
          <div style={{ fontSize: 11.5, color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8, fontWeight: 600 }}>
            {answers.projectName || quote.serviceLabel}
          </div>
          <div className="hero-amount" style={{ fontSize: 42, fontWeight: 800, color: C.text, letterSpacing: -1, marginBottom: 4, fontVariantNumeric: "tabular-nums" }}>
            {fmt(quote.total, currency)}
          </div>
          <div style={{ fontSize: 13, color: C.textSub, marginBottom: 4 }}>{quote.baseTypeLabel}{quote.timeline ? ` · ${quote.timeline}` : ""}</div>
          {answers.clientName && (
            <div style={{ fontSize: 13, color: C.textSub }}>
              Prepared for <strong>{answers.clientName}</strong>{answers.clientCompany ? ` · ${answers.clientCompany}` : ""}{answers.clientGst ? ` · GSTIN ${answers.clientGst}` : ""}
            </div>
          )}
          <div style={{ marginTop: 12, display: "inline-block", background: C.base, border: `1px solid ${C.surfaceBorder}`, borderRadius: 6, padding: "4px 12px", fontSize: 12, color: C.textMuted }}>
            Valid until {quote.validUntil}
          </div>
        </div>

        {answers.notes && (
          <div style={{ background: C.surface, border: `1px solid ${C.surfaceBorder}`, borderRadius: 10, padding: "18px 20px", marginBottom: 16 }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 8 }}>Note from {freelancer}</div>
            <div style={{ fontSize: 13.5, color: C.textSub, lineHeight: 1.65, whiteSpace: "pre-wrap" }}>{answers.notes}</div>
          </div>
        )}

        <div className="grid-2-col" style={{ display: "grid", gridTemplateColumns: (showPayment || showPackages) ? "1fr 1fr" : "1fr", gap: 16, marginBottom: 16 }}>

          {/* Breakdown */}
          <div style={{ background: C.surface, border: `1px solid ${C.surfaceBorder}`, borderRadius: 10, padding: "20px" }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 12 }}>Price Breakdown</div>
            {quote.basePrice > 0 && <Row label={`Base — ${quote.baseTypeLabel}`} value={fmt(quote.basePrice, currency)} />}
            {quote.pagesCost > 0 && answers.service === "website" && <Row label="Pages" value={`+${fmt(quote.pagesCost, currency)}`} />}
            {(quote.selectedAddons || []).map((a, i) => <Row key={i} label={`${a.icon} ${a.label}`} value={`+${fmt(a.cost, currency)}`} />)}
            {quote.lineItemTotal > 0 && <Row label="Line items" value={`+${fmt(quote.lineItemTotal, currency)}`} />}
            {quote.discount > 0 && <Row label={`Discount (${quote.discountPct}%)`} value={`−${fmt(quote.discount, currency)}`} />}
            {quote.gst > 0 && <Row label="GST (18%)" value={`+${fmt(quote.gst, currency)}`} />}
            <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 12, marginTop: 4 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: C.text }}>Total</span>
              <span style={{ fontSize: 16, fontWeight: 800, color: C.text, fontVariantNumeric: "tabular-nums" }}>{fmt(quote.total, currency)}</span>
            </div>
          </div>

          {(showPayment || showPackages) && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Payment */}
              {showPayment && (
                <div style={{ background: C.surface, border: `1px solid ${C.surfaceBorder}`, borderRadius: 10, padding: "20px" }}>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 12 }}>Payment</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <div style={{ background: C.base, borderRadius: 8, padding: "10px 12px", border: `1px solid ${C.surfaceBorder}` }}>
                      <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 2 }}>Advance ({quote.advancePct}%)</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: C.text, fontVariantNumeric: "tabular-nums" }}>{fmt(quote.advanceAmount, currency)}</div>
                    </div>
                    <div style={{ background: C.base, borderRadius: 8, padding: "10px 12px", border: `1px solid ${C.surfaceBorder}` }}>
                      <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 2 }}>On Delivery ({100 - quote.advancePct}%)</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: C.text, fontVariantNumeric: "tabular-nums" }}>{fmt(quote.remainingAmount, currency)}</div>
                    </div>
                  </div>
                  {answers.paymentDetails && (
                    <div style={{ marginTop: 10, fontSize: 12, color: C.textSub }}>Pay via: {answers.paymentDetails}</div>
                  )}
                  {upiQrDataUrl && (
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.surfaceBorder}`, display: "flex", alignItems: "center", gap: 12 }}>
                      <img src={upiQrDataUrl} alt="UPI QR" style={{ width: 76, height: 76, borderRadius: 6, border: `1px solid ${C.surfaceBorder}`, background: "#fff", flexShrink: 0 }} />
                      <div style={{ fontSize: 11.5, color: C.textSub, lineHeight: 1.45 }}>
                        <div style={{ fontWeight: 700, color: C.text }}>Scan UPI QR</div>
                        <div>Advance: {fmt(quote.advanceAmount > 0 ? quote.advanceAmount : quote.total, currency)}</div>
                        <div style={{ color: C.textMuted }}>{upiId}</div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Packages */}
              {showPackages && (
                <div style={{ background: C.surface, border: `1px solid ${C.surfaceBorder}`, borderRadius: 10, padding: "20px" }}>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 12 }}>Package Options</div>
                  {(quote.tierComparison || []).map(t => (
                    <div key={t.key} style={{
                      display: "flex", justifyContent: "space-between",
                      padding: "8px 10px", borderRadius: 6, marginBottom: 4,
                      background: t.key === "standard" ? C.surfaceHigh : "transparent",
                      border: `1px solid ${t.key === "standard" ? C.surfaceBorderHover : "transparent"}`,
                    }}>
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 600, color: C.text }}>{t.label}</div>
                        <div style={{ fontSize: 11, color: C.textMuted }}>{t.desc}</div>
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: C.text, fontVariantNumeric: "tabular-nums" }}>{fmt(t.total, currency)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Project details */}
        {(answers.projectDescription || answers.scopeIncluded || answers.scopeExcluded || answers.deliverables) && (
          <div style={{ background: C.surface, border: `1px solid ${C.surfaceBorder}`, borderRadius: 10, padding: "20px", marginBottom: 16 }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 12 }}>{portalLabels.projectSection}</div>
            {answers.projectDescription && <p style={{ fontSize: 13.5, color: C.textSub, lineHeight: 1.65, marginBottom: 14 }}>{answers.projectDescription}</p>}
            <div className="grid-2-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {answers.startDate && <div><div style={{ fontSize: 11, color: C.textMuted, marginBottom: 2 }}>Start</div><div style={{ fontSize: 13, color: C.text }}>{answers.startDate}</div></div>}
              {answers.endDate && <div><div style={{ fontSize: 11, color: C.textMuted, marginBottom: 2 }}>Est. Completion</div><div style={{ fontSize: 13, color: C.text }}>{answers.endDate}</div></div>}
            </div>
            {answers.scopeIncluded && (
              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: 11, color: C.success, fontWeight: 600, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.4 }}>{portalLabels.includedLabel}</div>
                <div style={{ fontSize: 13, color: C.textSub, whiteSpace: "pre-wrap", lineHeight: 1.65, background: C.base, border: `1px solid ${C.surfaceBorder}`, borderRadius: 6, padding: "10px 12px" }}>{answers.scopeIncluded}</div>
              </div>
            )}
            {answers.scopeExcluded && (
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 11, color: C.danger, fontWeight: 600, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.4 }}>Not Included</div>
                <div style={{ fontSize: 13, color: C.textSub, whiteSpace: "pre-wrap", lineHeight: 1.65, background: C.base, border: `1px solid ${C.surfaceBorder}`, borderRadius: 6, padding: "10px 12px" }}>{answers.scopeExcluded}</div>
              </div>
            )}
            {answers.deliverables && (
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 11, color: C.textMuted, fontWeight: 600, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.4 }}>{portalLabels.deliverablesLabel}</div>
                <div style={{ fontSize: 13, color: C.textSub, whiteSpace: "pre-wrap", lineHeight: 1.65, background: C.base, border: `1px solid ${C.surfaceBorder}`, borderRadius: 6, padding: "10px 12px" }}>{answers.deliverables}</div>
              </div>
            )}
          </div>
        )}

        {/* Features */}
        {(quote.selectedAddons || []).length > 0 && (
          <div style={{ background: C.surface, border: `1px solid ${C.surfaceBorder}`, borderRadius: 10, padding: "20px", marginBottom: 16 }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 12 }}>{portalLabels.addonsSection}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {quote.selectedAddons.map((a, i) => (
                <span key={i} style={{ background: C.base, border: `1px solid ${C.surfaceBorder}`, borderRadius: 6, padding: "4px 10px", fontSize: 12, color: C.textSub }}>
                  {a.icon} {a.label}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Milestones */}
        {(answers.milestones || []).length > 0 && (
          <div style={{ background: C.surface, border: `1px solid ${C.surfaceBorder}`, borderRadius: 10, padding: "20px", marginBottom: 16 }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 12 }}>Milestones</div>
            {answers.milestones.map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: i < answers.milestones.length - 1 ? `1px solid ${C.surfaceBorder}` : "none" }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: C.text }}>{m.name || `Milestone ${i + 1}`}</div>
                  {m.date && <div style={{ fontSize: 11, color: C.textMuted }}>{m.date}</div>}
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, color: C.text, fontVariantNumeric: "tabular-nums" }}>
                  {m.amount ? fmt(parseFloat(m.amount), currency) : "—"}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Terms */}
        {answers.termsText && (
          <div style={{ background: C.surface, border: `1px solid ${C.surfaceBorder}`, borderRadius: 10, padding: "20px", marginBottom: 16 }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 12 }}>Terms & Conditions</div>
            <div style={{ fontSize: 12, color: C.textSub, lineHeight: 1.85, whiteSpace: "pre-wrap", background: C.base, border: `1px solid ${C.surfaceBorder}`, borderRadius: 6, padding: "12px 14px" }}>
              {answers.termsText}
            </div>
          </div>
        )}

        {/* Accept / Reject */}
        <div style={{ background: C.surface, border: `1px solid ${C.surfaceBorder}`, borderRadius: 10, padding: "24px", textAlign: "center" }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: C.text, marginBottom: 4 }}>Ready to proceed?</div>
          <div style={{ fontSize: 13, color: C.textMuted, marginBottom: 20 }}>
            Review the quote above and let {freelancer} know your decision.
          </div>

          {showNote ? (
            <div style={{ textAlign: "left" }}>
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Tell us what you'd like changed..."
                rows={3}
                style={{
                  width: "100%", padding: "10px 12px", borderRadius: 8,
                  border: `1px solid ${C.surfaceBorderHover}`, background: C.base, color: C.text, fontSize: 13.5,
                  fontFamily: "inherit", resize: "vertical",
                  marginBottom: 10, boxSizing: "border-box", outline: "none",
                }}
              />
              <div style={{ display: "flex", gap: 8 }}>
                <button type="button" onClick={() => { setShowNote(false); setStatus(null); }} style={ghostBtn}>Cancel</button>
                <button type="button" onClick={() => finalSubmit("rejected", note)} style={rejectBtn}>Submit</button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button type="button" onClick={() => { setStatus("rejected"); setShowNote(true); }} style={rejectBtn}>Decline</button>
              <button type="button" onClick={() => finalSubmit("accepted", "")} style={acceptBtn}>Accept Quote</button>
            </div>
          )}
        </div>

        <div style={{ textAlign: "center", marginTop: 24, fontSize: 11, color: C.textMuted }}>
          Powered by DealDraft
        </div>
      </div>
    </div>
  );
}

const center = {
  minHeight: "100vh", background: C.base,
  display: "flex", flexDirection: "column",
  alignItems: "center", justifyContent: "center",
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  padding: 24,
};
const logoBadge = {
  width: 52, height: 52, borderRadius: 12,
  background: "#FFFFFF", border: `1px solid ${C.surfaceBorder}`,
  overflow: "hidden", padding: 4,
  display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18,
};
const acceptBtn = {
  padding: "10px 24px", borderRadius: 8, border: "none",
  background: C.accent, color: "#fff",
  fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
};
const rejectBtn = {
  padding: "10px 24px", borderRadius: 8, border: "1px solid rgba(220,38,38,0.3)",
  background: "#FFFFFF", color: C.danger, fontSize: 14, fontWeight: 600,
  cursor: "pointer", fontFamily: "inherit"
};
const ghostBtn  = {
  flex: 1, padding: "9px", borderRadius: 8, border: `1px solid ${C.surfaceBorderHover}`,
  background: "transparent", color: C.textSub, fontSize: 13, cursor: "pointer",
  fontFamily: "inherit"
};
