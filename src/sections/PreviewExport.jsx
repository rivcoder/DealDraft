import { useState } from "react";
import { calculateQuote, fmt, generateWhatsAppMessage, generateEmailBody, generateTextQuote, saveQuoteToHistory, generateQuoteId, sanitize, sanitizeMultiline } from "../utils/calculate";
import { loadCustomConfig, getPricingForMode } from "../data/pricingLoader";
import { extractUpiId, buildUpiUri, generateQrSvg } from "../utils/qr";
import { Card, CardTitle, PriceRow, Btn, Divider, Toggle, TextInput, C } from "../components/UI";

// ── PDF Generator ─────────────────────────────────────────────────────────────
function buildPDFHtml(answers, quote, currency, profile) {
  // ── Sanitize ALL user input before it touches HTML ──────────────────────
  const freelancer    = sanitize(profile?.name || answers.freelancerName || "Freelancer");
  const company       = sanitize(profile?.company || answers.freelancerCompany || "");
  const email         = sanitize(profile?.email || answers.freelancerEmail || "");
  const phone         = sanitize(profile?.phone || answers.freelancerPhone || "");
  const website       = sanitize(profile?.website || "");
  const gst           = sanitize(profile?.gst || "");
  const logo          = profile?.logo || null; // validated raster base64
  const client        = sanitize(answers.clientName || "Valued Client");
  const clientCompany = sanitize(answers.clientCompany || "");
  const clientGst     = sanitize(answers.clientGst || "");
  const projectName   = sanitize(answers.projectName || "");
  const quoteId       = sanitize(answers.quoteId || "");
  const paymentDets   = sanitize(answers.paymentDetails || "");
  const baseTypeLabel = sanitize(quote.baseTypeLabel || "");
  const serviceLabel  = sanitize(quote.serviceLabel || "");
  const timeline      = sanitize(quote.timeline || "");
  const validityDays  = answers.validityDays ?? 30;

  // multiline fields — preserve line breaks
  const projectDesc   = sanitizeMultiline(answers.projectDescription || "");
  const scopeIncluded = sanitizeMultiline(answers.scopeIncluded || "");
  const scopeExcluded = sanitizeMultiline(answers.scopeExcluded || "");
  const deliverables  = sanitizeMultiline(answers.deliverables || "");
  const termsText     = sanitizeMultiline(answers.termsText || "");
  const coverNotes    = sanitizeMultiline(answers.notes || "");

  const upiId = extractUpiId(answers.paymentDetails || "");
  const upiUri = upiId ? buildUpiUri({
    upiId,
    name: profile?.company || profile?.name || answers.freelancerName || "DealDraft",
    amount: quote.advanceAmount > 0 ? quote.advanceAmount : quote.total,
    note: quoteId ? `Quote ${quoteId}` : "Quote Payment",
  }) : null;
  const upiQrSvg = upiUri ? generateQrSvg(upiUri, 96) : "";

  const mode = answers.mode || "freelancer";
  const customCfg = mode === "custom" ? loadCustomConfig() : null;
  const customRole = customCfg?.roleName ? sanitize(customCfg.roleName) : "";
  const showPackages = answers.showPackageTiers !== undefined
    ? !!answers.showPackageTiers
    : (mode === "custom" ? !!customCfg?.showPackages : true);
  const showPayment = mode === "custom" ? customCfg?.sections?.payment !== false : true;
  const MODE_PDF_LABELS = {
    freelancer: { providerRole: "Freelancer / Developer", projectSection: "Project Scope & Deliverables", sigRole: "Freelancer Signature", addonsSection: "Included Features & Add-ons" },
    business: { providerRole: "Consultant / Advisory Firm", projectSection: "Engagement & Scope Details", sigRole: "Consultant Signature", addonsSection: "Included Services & Support" },
    consultant: { providerRole: "Consultant / Advisory Firm", projectSection: "Engagement & Scope Details", sigRole: "Consultant Signature", addonsSection: "Included Services & Support" },
    contractor: { providerRole: "Contractor / Trade Firm", projectSection: "Work & Site Scope Details", sigRole: "Contractor Signature", addonsSection: "Included Scope & Extras" },
    product: { providerRole: "Store / Supplier", projectSection: "Order Specifications", sigRole: "Supplier Signature", addonsSection: "Included Add-ons & Packaging" },
    events: { providerRole: "Event / Studio Team", projectSection: "Event & Venue Details", sigRole: "Event / Studio Signature", addonsSection: "Included Event & Crew Add-ons" },
    agency: { providerRole: "Agency / Studio", projectSection: "Campaign & SOW Details", sigRole: "Agency Representative Signature", addonsSection: "Included Services & Add-ons" },
    custom: {
      providerRole: customRole || "Provider / Business",
      projectSection: "Project Details",
      sigRole: customRole ? `${customRole} Signature` : "Provider Signature",
      addonsSection: "Included Add-ons",
    },
  };
  const pdfLabels = MODE_PDF_LABELS[mode] || MODE_PDF_LABELS.freelancer;

  const milestones      = answers.milestones || [];
  const platforms       = (answers.platforms || []).map(sanitize);
  const includeApproval = answers.includeApproval !== false;

  return `<!DOCTYPE html>
<html>
<head>
<title>Quotation — ${client}${quoteId ? ` (${quoteId})` : ""}</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Inter','Segoe UI',Arial,sans-serif;padding:36px 40px;color:#111113;background:#fff;max-width:820px;margin:0 auto;font-size:13.5px;line-height:1.55;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .header{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;margin-bottom:26px;padding-bottom:20px;border-bottom:2px solid #18181B}
  .brand-block{display:flex;align-items:flex-start;gap:14px}
  .logo{width:56px;height:56px;object-fit:contain;border-radius:8px;border:1px solid #E5E5E0;padding:3px}
  .brand-name{font-size:21px;font-weight:800;color:#111113;letter-spacing:-0.4px}
  .brand-sub{font-size:12px;color:#4B4B52;margin-top:2px}
  .meta{text-align:right;font-size:12px;color:#4B4B52;line-height:1.85;flex-shrink:0}
  .badge{display:inline-block;background:#18181B;color:#FFFFFF;border-radius:6px;padding:4px 10px;font-size:10.5px;font-weight:700;letter-spacing:0.4px;text-transform:uppercase}
  .hero{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;background:#F7F7F5;border:1px solid #E5E5E0;border-radius:10px;padding:18px 20px;margin-bottom:22px}
  .hero-title{font-size:22px;font-weight:800;color:#111113;letter-spacing:-0.5px;margin-bottom:4px}
  .hero-sub{font-size:12.5px;color:#4B4B52}
  .hero-total-label{font-size:10.5px;text-transform:uppercase;letter-spacing:0.8px;color:#73737D;font-weight:700;text-align:right}
  .hero-total{font-size:26px;font-weight:800;color:#111113;font-variant-numeric:tabular-nums;letter-spacing:-0.6px;text-align:right}
  .section{margin-bottom:22px;break-inside:avoid}
  .section-title{font-size:10.5px;font-weight:700;color:#18181B;text-transform:uppercase;letter-spacing:1.2px;margin-bottom:10px;padding-bottom:5px;border-bottom:1px solid #E5E5E0}
  .two-col{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  .info-block{background:#F7F7F5;border:1px solid #E5E5E0;border-radius:8px;padding:13px 15px}
  .info-label{font-size:10px;color:#73737D;text-transform:uppercase;letter-spacing:0.6px;font-weight:700;margin-bottom:3px}
  .info-value{font-size:14px;color:#111113;font-weight:700}
  .info-meta{font-size:12px;color:#4B4B52;margin-top:2px}
  table{width:100%;border-collapse:collapse;margin-top:4px}
  th{text-align:left;padding:9px 10px;background:#F7F7F5;font-size:11.5px;color:#4B4B52;font-weight:700;border-bottom:1px solid #E5E5E0}
  td{padding:9px 10px;border-bottom:1px solid #EFEFEA;font-size:13px;color:#111113;vertical-align:top}
  .amount{text-align:right;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
  .total-row td{font-weight:800;font-size:15.5px;border-top:2px solid #18181B;border-bottom:none;color:#111113;padding-top:12px}
  .discount{color:#15803D}
  .features{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
  .tag{background:#F7F7F5;color:#18181B;border:1px solid #E5E5E0;border-radius:6px;padding:4px 10px;font-size:11.5px;font-weight:500}
  .tiers{display:grid;grid-template-columns:repeat(3, 1fr);gap:10px}
  .tier{border:1px solid #E5E5E0;border-radius:8px;padding:13px 12px;text-align:center}
  .tier.active{border:2px solid #18181B;background:#F7F7F5}
  .tier-label{font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:#73737D}
  .tier.active .tier-label{color:#18181B}
  .tier-price{font-size:17px;font-weight:800;color:#111113;margin:5px 0;font-variant-numeric:tabular-nums}
  .tier-desc{font-size:11.5px;color:#4B4B52;line-height:1.4}
  .tier-badge{display:inline-block;margin-top:6px;font-size:10px;font-weight:600;color:#18181B;background:#E5E5E0;padding:2px 7px;border-radius:4px}
  .validity{background:#F7F7F5;border-left:3px solid #18181B;border-radius:4px;padding:9px 13px;font-size:12px;color:#4B4B52;margin-bottom:20px}
  .terms-box{background:#F7F7F5;border:1px solid #E5E5E0;border-radius:8px;padding:14px 16px;font-size:12px;color:#333;line-height:1.75;white-space:pre-wrap}
  .legal-note{font-size:10.5px;color:#73737D;margin-top:6px}
  .approval{margin-top:28px;padding-top:18px;border-top:2px solid #18181B;break-inside:avoid}
  .approval-title{font-size:13.5px;font-weight:700;color:#111113;margin-bottom:16px}
  .sig-grid{display:grid;grid-template-columns:1fr 1fr;gap:24px}
  .sig-block .sig-line{border-bottom:1px solid #A1A1AA;height:38px;margin-bottom:6px}
  .sig-block .sig-label{font-size:11px;color:#73737D}
  .footer{margin-top:28px;padding-top:12px;border-top:1px solid #E5E5E0;display:flex;justify-content:space-between;font-size:11px;color:#73737D}
  .scope-box{background:#F7F7F5;border:1px solid #E5E5E0;border-radius:8px;padding:12px 14px;font-size:12.5px;white-space:pre-wrap;line-height:1.65;color:#111113}
  .payment-wrap{display:flex;gap:14px;align-items:stretch}
  .payment-boxes{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .payment-box{background:#F7F7F5;border:1px solid #E5E5E0;border-radius:8px;padding:13px 14px;font-size:12.5px;color:#111113}
  .qr-box{width:136px;flex-shrink:0;background:#FFFFFF;border:1px solid #E5E5E0;border-radius:8px;padding:10px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center}
  .qr-caption{font-size:10px;font-weight:700;color:#111113;margin-top:5px;text-transform:uppercase;letter-spacing:0.4px}
  .qr-sub{font-size:9.5px;color:#73737D;word-break:break-all;margin-top:2px}
  @media print{body{padding:12px}@page{margin:12mm}}
</style>
</head>
<body>

<!-- HEADER -->
<div class="header">
  <div class="brand-block">
    ${logo ? `<img src="${logo}" class="logo" alt="logo"/>` : ""}
    <div>
      <div class="brand-name">${company || freelancer}</div>
      ${company ? `<div class="brand-sub">${freelancer}</div>` : ""}
      ${email ? `<div class="brand-sub">${email}</div>` : ""}
      ${phone ? `<div class="brand-sub">${phone}</div>` : ""}
      ${website ? `<div class="brand-sub">${website}</div>` : ""}
      ${gst ? `<div class="brand-sub"><strong>GSTIN:</strong> ${gst}</div>` : ""}
    </div>
  </div>
  <div class="meta">
    ${quoteId ? `<div><strong>Quote ID:</strong> ${quoteId}</div>` : ""}
    <div><strong>Date:</strong> ${sanitize(quote.createdOn)}</div>
    <div><strong>Valid Until:</strong> ${sanitize(quote.validUntil)} (${validityDays} days)</div>
    <div style="margin-top:6px"><span class="badge">${serviceLabel}</span></div>
  </div>
</div>

<!-- HERO -->
<div class="hero">
  <div>
    <div class="hero-title">${projectName || serviceLabel + " Quotation"}</div>
    <div class="hero-sub">${baseTypeLabel}${timeline ? ` · ${timeline} delivery` : ""}${platforms.length ? ` · ${platforms.join(", ")}` : ""}</div>
  </div>
  <div>
    <div class="hero-total-label">Total Estimate</div>
    <div class="hero-total">${fmt(quote.total, currency)}</div>
  </div>
</div>

<div class="validity">Valid for <strong>${validityDays} days</strong> (until <strong>${sanitize(quote.validUntil)}</strong>). Pricing applies to the scope outlined below.</div>

${coverNotes ? `<div class="section"><div class="section-title">Proposal Summary</div><div class="scope-box">${coverNotes}</div></div>` : ""}

<!-- CLIENT & PROVIDER -->
<div class="section">
  <div class="section-title">Prepared For &amp; By</div>
  <div class="two-col">
    <div class="info-block">
      <div class="info-label">Client</div>
      <div class="info-value">${client}</div>
      ${clientCompany ? `<div class="info-meta">${clientCompany}</div>` : ""}
      ${answers.clientEmail ? `<div class="info-meta">${sanitize(answers.clientEmail)}</div>` : ""}
      ${answers.clientPhone ? `<div class="info-meta">${sanitize(answers.clientPhone)}</div>` : ""}
      ${clientGst ? `<div class="info-meta"><strong>GSTIN:</strong> ${clientGst}</div>` : ""}
    </div>
    <div class="info-block">
      <div class="info-label">${pdfLabels.providerRole}</div>
      <div class="info-value">${company || freelancer}</div>
      ${company ? `<div class="info-meta">${freelancer}</div>` : ""}
      ${email ? `<div class="info-meta">${email}</div>` : ""}
      ${phone ? `<div class="info-meta">${phone}</div>` : ""}
      ${gst ? `<div class="info-meta"><strong>GSTIN:</strong> ${gst}</div>` : ""}
    </div>
  </div>
</div>

<!-- PROJECT DETAILS -->
${answers.projectDescription || answers.scopeIncluded || answers.scopeExcluded || answers.deliverables || answers.startDate || answers.endDate ? `
<div class="section">
  <div class="section-title">${pdfLabels.projectSection}</div>
  ${projectDesc ? `<p style="margin-bottom:12px;line-height:1.65;color:#333;font-size:13px">${projectDesc}</p>` : ""}
  ${(answers.startDate || answers.endDate) ? `
  <div class="two-col" style="margin-bottom:12px">
    ${answers.startDate ? `<div class="info-block"><div class="info-label">Start Date</div><div class="info-value">${sanitize(answers.startDate)}</div></div>` : ""}
    ${answers.endDate ? `<div class="info-block"><div class="info-label">Estimated Completion</div><div class="info-value">${sanitize(answers.endDate)}</div></div>` : ""}
  </div>` : ""}
  ${scopeIncluded ? `<div style="margin-top:10px"><div class="info-label" style="margin-bottom:5px">Included Scope</div><div class="scope-box">${scopeIncluded}</div></div>` : ""}
  ${scopeExcluded ? `<div style="margin-top:10px"><div class="info-label" style="margin-bottom:5px">Excluded from Scope</div><div class="scope-box">${scopeExcluded}</div></div>` : ""}
  ${deliverables ? `<div style="margin-top:10px"><div class="info-label" style="margin-bottom:5px">Key Deliverables</div><div class="scope-box">${deliverables}</div></div>` : ""}
</div>` : ""}

<!-- PACKAGE TIERS -->
${showPackages ? `
<div class="section">
  <div class="section-title">Package Options</div>
  <div class="tiers">
    ${quote.tierComparison.map(t => `
      <div class="tier ${t.key === "standard" ? "active" : ""}">
        <div class="tier-label">${sanitize(t.label)}</div>
        <div class="tier-price">${fmt(t.total, currency)}</div>
        <div class="tier-desc">${sanitize(t.desc)}</div>
        ${t.key === "standard" ? `<span class="tier-badge">Selected Quote</span>` : ""}
      </div>`).join("")}
  </div>
</div>` : ""}

<!-- PRICE BREAKDOWN -->
<div class="section">
  <div class="section-title">Price Breakdown</div>
  <table>
    <tr><th>Item</th><th style="text-align:right">Amount</th></tr>
    ${quote.basePrice > 0 ? `<tr><td>Base — ${baseTypeLabel}</td><td class="amount">${fmt(quote.basePrice, currency)}</td></tr>` : ""}
    ${quote.pagesCost > 0 ? `<tr><td>Pages</td><td class="amount">+${fmt(quote.pagesCost, currency)}</td></tr>` : ""}
    ${quote.selectedAddons.map(a => `<tr><td>${sanitize(a.icon)} ${sanitize(a.label)}</td><td class="amount">+${fmt(a.cost, currency)}</td></tr>`).join("")}
    ${(answers.lineItems || []).map(item => {
      let amt = 0, desc = sanitize(item.description || "Line item");
      if (item.type === "hourly") { amt = (parseFloat(item.hours)||0)*(parseFloat(item.rate)||0); desc += ` (${sanitize(item.hours)}h × ₹${sanitize(item.rate)}/hr)`; }
      else if (item.type === "quantity") { amt = (parseFloat(item.qty)||0)*(parseFloat(item.unitPrice)||0); desc += ` (${sanitize(item.qty)} × ₹${sanitize(item.unitPrice)})`; }
      else amt = parseFloat(item.amount)||0;
      return amt > 0 ? `<tr><td>${desc}</td><td class="amount">+${fmt(amt, currency)}</td></tr>` : "";
    }).join("")}
    <tr><td><strong>Subtotal</strong></td><td class="amount"><strong>${fmt(quote.subtotal, currency)}</strong></td></tr>
    ${quote.discount > 0 ? `<tr><td class="discount">Discount (${quote.discountPct}%)</td><td class="amount discount">−${fmt(quote.discount, currency)}</td></tr>` : ""}
    ${quote.gst > 0 ? `<tr><td>GST (18%)</td><td class="amount">+${fmt(quote.gst, currency)}</td></tr>` : ""}
    <tr class="total-row"><td>TOTAL ESTIMATE</td><td class="amount">${fmt(quote.total, currency)}</td></tr>
  </table>
</div>

<!-- PAYMENT TERMS & UPI QR -->
${showPayment ? `
<div class="section">
  <div class="section-title">Payment Terms</div>
  <div class="payment-wrap">
    <div class="payment-boxes">
      <div class="payment-box">
        <div class="info-label">Advance (${answers.advancePct ?? 50}%)</div>
        <div style="font-size:17px;font-weight:800;margin:4px 0;font-variant-numeric:tabular-nums">${fmt(quote.advanceAmount, currency)}</div>
        <div style="font-size:11.5px;color:#4B4B52">Due before work starts</div>
      </div>
      <div class="payment-box">
        <div class="info-label">On Delivery (${100 - (answers.advancePct ?? 50)}%)</div>
        <div style="font-size:17px;font-weight:800;margin:4px 0;font-variant-numeric:tabular-nums">${fmt(quote.remainingAmount, currency)}</div>
        <div style="font-size:11.5px;color:#4B4B52">Due on completion</div>
      </div>
    </div>
    ${upiQrSvg ? `
    <div class="qr-box">
      ${upiQrSvg}
      <div class="qr-caption">Scan to Pay Advance</div>
      <div class="qr-sub">${sanitize(upiId)}</div>
    </div>` : ""}
  </div>
  ${paymentDets ? `<div style="margin-top:10px;font-size:12.5px;color:#333"><strong>Payment details:</strong> ${paymentDets}</div>` : ""}
  ${answers.latePaymentCharge ? `<div style="margin-top:5px;font-size:12px;color:#4B4B52">Late payment fee: ${sanitize(answers.latePaymentCharge)}% per week after ${sanitize(answers.latePaymentGrace || "3")} days grace period</div>` : ""}
</div>` : ""}

<!-- MILESTONES -->
${milestones.length > 0 ? `
<div class="section">
  <div class="section-title">Project Milestones</div>
  <table>
    <tr><th>#</th><th>Milestone</th><th>Due Date</th><th style="text-align:right">Amount</th></tr>
    ${milestones.map((m, i) => `
      <tr>
        <td>${i + 1}</td>
        <td><strong>${sanitize(m.name || "—")}</strong>${m.description ? `<br/><span style="font-size:11.5px;color:#73737D">${sanitize(m.description)}</span>` : ""}</td>
        <td>${sanitize(m.date || "—")}</td>
        <td class="amount">${m.amount ? fmt(parseFloat(m.amount), currency) : "—"}</td>
      </tr>`).join("")}
  </table>
</div>` : ""}

<!-- INCLUDED FEATURES -->
${quote.selectedAddons.length > 0 ? `
<div class="section">
  <div class="section-title">${pdfLabels.addonsSection}</div>
  <div class="features">
    ${quote.selectedAddons.map(a => `<span class="tag">${sanitize(a.icon)} ${sanitize(a.label)}</span>`).join("")}
  </div>
</div>` : ""}

<!-- TERMS -->
${termsText ? `
<div class="section">
  <div class="section-title">Terms &amp; Conditions</div>
  <div class="terms-box">${termsText}</div>
  <div class="legal-note">Template terms provided for convenience — not formal legal advice.</div>
</div>` : ""}

<!-- APPROVAL -->
${includeApproval ? `
<div class="approval">
  <div class="approval-title">Client Approval</div>
  <div class="sig-grid">
    <div class="sig-block">
      <div class="sig-line"></div>
      <div class="sig-label">Client Signature</div>
    </div>
    <div class="sig-block">
      <div class="sig-line"></div>
      <div class="sig-label">Date of Approval</div>
    </div>
    <div class="sig-block">
      <div class="sig-line"></div>
      <div class="sig-label">Client Name (Print)</div>
    </div>
    <div class="sig-block">
      <div class="sig-line"></div>
      <div class="sig-label">${pdfLabels.sigRole}</div>
    </div>
  </div>
</div>` : ""}

<div class="footer">
  <span>Generated by DealDraft · ${sanitize(quote.createdOn)}</span>
  <span>Estimate valid ${validityDays} days · Subject to agreed scope</span>
</div>

</body>
</html>`;
}

// ── Generate client portal link ───────────────────────────────────────────────
function generatePortalLink(answers, quote, profile, customMeta = null) {
  try {
    const safeProfile = profile ? { ...profile, logo: null } : null;
    const { internalNotes, ...safeAnswers } = answers || {};
    const payload = {
      answers: safeAnswers,
      quote,
      profile: safeProfile,
      currency: answers.currency || "INR",
      ...(customMeta ? { customMeta } : {}),
    };
    const json = JSON.stringify(payload);
    const encoded = btoa(encodeURIComponent(json));
    return `${window.location.origin}${window.location.pathname}#${encoded}`;
  } catch {
    return null;
  }
}

export default function PreviewExport({ answers, setAnswers, profile, onNew, setActive }) {
  const currency = answers.currency || "INR";
  const [quoteId] = useState(() => answers.quoteId || generateQuoteId());
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [linkError, setLinkError] = useState("");
  const [editingTiers, setEditingTiers] = useState(false);

  const answersWithId = { ...answers, quoteId };
  const quote = calculateQuote(answersWithId);
  if (!quote) return (
    <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>
      <div style={{ fontSize: 36, marginBottom: 12 }}>⚠️</div>
      <div style={{ fontWeight: 700, color: "#ef4444", fontSize: 16 }}>No service selected</div>
      <div style={{ marginTop: 8, fontSize: 13, color: "#94a3b8", marginBottom: 20 }}>
        Please select a service first in the Pricing section to view the preview.
      </div>
      {setActive && (
        <Btn onClick={() => setActive("pricing")} variant="primary" style={{ padding: "8px 20px" }}>
          Go to Pricing
        </Btn>
      )}
    </div>
  );

  const handlePDF = () => {
    const html = buildPDFHtml(answersWithId, quote, currency, profile);
    const win = window.open("", "_blank");
    if (!win) { alert("Pop-up blocked! Please allow pop-ups for this site."); return; }
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 700);
  };

  const handleWhatsApp = () => {
    const msg = generateWhatsAppMessage(answersWithId, quote, currency);
    const phone = answers.clientPhone?.replace(/\D/g, "") || "";
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const handleEmail = () => {
    const { subject, body } = generateEmailBody(answersWithId, quote, currency);
    window.open(`mailto:${answers.clientEmail || ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, "_blank");
  };

  const handleCopy = () => {
    const text = generateTextQuote(answersWithId, quote, currency);
    navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };

  const handleSave = () => {
    saveQuoteToHistory(answersWithId, quote, quoteId, answers.mode);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const validityDays = answers.validityDays ?? 30;
  const isCustomMode = (answers.mode || "freelancer") === "custom";
  const customCfgPreview = isCustomMode ? loadCustomConfig() : null;
  const showPackages = answers.showPackageTiers !== undefined
    ? !!answers.showPackageTiers
    : (isCustomMode ? !!customCfgPreview?.showPackages : true);
  const defaultTiers = getPricingForMode(answers.mode || "freelancer").TIERS || {};
  const hasCustomTiers = Object.values(answers.customTiers || {}).some(t => (t?.label && t.label.trim()) || (t?.desc && t.desc.trim()));
  const updateTierField = (tierKey, field, val) => {
    setAnswers(a => {
      const nextTiers = { ...(a.customTiers || {}) };
      const cur = { ...(nextTiers[tierKey] || {}), [field]: val };
      if (!cur.label && !cur.desc) delete nextTiers[tierKey];
      else nextTiers[tierKey] = cur;
      return { ...a, customTiers: nextTiers };
    });
  };
  const showPayment = isCustomMode ? customCfgPreview?.sections?.payment !== false : true;
  const portalCustomMeta = isCustomMode ? {
    showPackages,
    showPayment,
    customRole: customCfgPreview?.roleName || "",
  } : null;

  const handleShareLink = () => {
    setLinkError("");
    const link = generatePortalLink(answersWithId, quote, profile, portalCustomMeta);
    if (!link) { setLinkError("Could not generate link — quote may be too large."); return; }
    if (link.length > 100000) { setLinkError("Quote has too much data for a URL. Remove some line items or shorten descriptions."); return; }
    navigator.clipboard.writeText(link).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 3000);
    }).catch(() => {
      setLinkError("Could not copy — please copy manually: " + link.substring(0, 60) + "...");
    });
  };
  const upiId = extractUpiId(answers.paymentDetails || "");
  const upiUri = upiId ? buildUpiUri({
    upiId,
    name: profile?.company || profile?.name || answers.freelancerName || "DealDraft",
    amount: quote.advanceAmount > 0 ? quote.advanceAmount : quote.total,
    note: `Quote ${quoteId}`,
  }) : null;
  const upiQrDataUrl = upiUri
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(generateQrSvg(upiUri, 110))}`
    : null;

  return (
    <div>
      {/* Hero */}
      <div style={{
        textAlign: "center", marginBottom: 16, padding: "28px 20px",
        background: C.surface, borderRadius: 10, border: `1px solid ${C.surfaceBorder}`,
      }}>
        <div style={{ fontSize: 11.5, color: C.textMuted, letterSpacing: 1.4, textTransform: "uppercase", marginBottom: 8, fontWeight: 600 }}>
          {answers.projectName || quote.serviceLabel}
        </div>
        <div className="hero-amount" style={{ fontSize: 44, fontWeight: 800, color: C.text, letterSpacing: -1, fontVariantNumeric: "tabular-nums" }}>
          {fmt(quote.total, currency)}
        </div>
        <div style={{ fontSize: 13, color: C.textSub, marginTop: 6 }}>
          {quote.baseTypeLabel} · {quote.timeline}
        </div>
        {answers.clientName && <div style={{ fontSize: 12.5, color: C.text, fontWeight: 600, marginTop: 4 }}>For: {answers.clientName}{answers.clientCompany ? ` · ${answers.clientCompany}` : ""}</div>}
        <div style={{ fontSize: 11.5, color: C.textMuted, marginTop: 4 }}>Valid until {quote.validUntil} · {quoteId}</div>
      </div>

      {answers.notes && (
        <Card style={{ marginBottom: 14 }}>
          <CardTitle>Cover Note</CardTitle>
          <div style={{ fontSize: 13.5, color: C.textSub, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
            {answers.notes}
          </div>
        </Card>
      )}

      {/* Tiers */}
      <Card style={{ marginBottom: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <CardTitle style={{ marginBottom: 0 }}>Package Options (3-Tier Comparison)</CardTitle>
          {showPackages && (
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {hasCustomTiers && (
                <button
                  type="button"
                  onClick={() => setAnswers(a => ({ ...a, customTiers: {} }))}
                  style={{
                    border: `1px solid ${C.surfaceBorderHover}`, background: "#FFFFFF",
                    color: C.textSub, borderRadius: 6, padding: "5px 9px",
                    fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                  }}
                >
                  ↺ Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setEditingTiers(v => !v)}
                style={{
                  border: `1px solid ${editingTiers ? C.accent : C.surfaceBorderHover}`,
                  background: editingTiers ? C.accent : C.surfaceHigh,
                  color: editingTiers ? "#FFFFFF" : C.text,
                  borderRadius: 6, padding: "5px 11px",
                  fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                }}
              >
                {editingTiers ? "Done Editing" : "Customize Tiers"}
              </button>
            </div>
          )}
        </div>

        <Toggle
          label="Show 3-Tier Package Comparison"
          sublabel="Shows Basic / Standard / Premium options in preview, PDF & client portal"
          checked={showPackages}
          onChange={v => {
            setAnswers(a => ({ ...a, showPackageTiers: v }));
            if (!v) setEditingTiers(false);
          }}
        />

        {showPackages && (
          <div style={{ marginTop: 12 }}>
            <div className="packages-container" style={{ display: "flex", gap: 8 }}>
              {quote.tierComparison.map(tier => (
                <div key={tier.key} style={{
                  flex: 1, background: tier.key === "standard" ? C.surfaceHigh : C.base, borderRadius: 8, padding: 14, textAlign: "center",
                  border: `1.5px solid ${tier.key === "standard" ? C.accent : C.surfaceBorder}`,
                }}>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: tier.key === "standard" ? C.text : C.textMuted, marginBottom: 5, textTransform: "uppercase" }}>{tier.label}</div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: C.text, fontVariantNumeric: "tabular-nums" }}>{fmt(tier.total, currency)}</div>
                  <div style={{ fontSize: 10.5, color: C.textMuted, marginTop: 3 }}>{tier.desc}</div>
                </div>
              ))}
            </div>

            {editingTiers && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.surfaceBorder}`, display: "grid", gap: 10 }}>
                {quote.tierComparison.map(tier => {
                  const def = defaultTiers[tier.key] || {};
                  const cur = answers.customTiers?.[tier.key] || {};
                  return (
                    <div key={tier.key} className="grid-2-col" style={{
                      display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: 10,
                      background: C.base, padding: 10, borderRadius: 8, border: `1px solid ${C.surfaceBorder}`,
                    }}>
                      <TextInput
                        label={`${def.label || tier.key} Title`}
                        value={cur.label ?? ""}
                        onChange={v => updateTierField(tier.key, "label", v)}
                        placeholder={def.label || tier.label}
                      />
                      <TextInput
                        label="What's included / Description"
                        value={cur.desc ?? ""}
                        onChange={v => updateTierField(tier.key, "desc", v)}
                        placeholder={def.desc || tier.desc}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Breakdown */}
      <Card style={{ marginBottom: 14 }}>
        <CardTitle>Price Breakdown</CardTitle>
        {quote.basePrice > 0 && <PriceRow label={`Base — ${quote.baseTypeLabel}`} value={fmt(quote.basePrice, currency)} />}
        {quote.pagesCost > 0 && <PriceRow label="Pages" value={`+${fmt(quote.pagesCost, currency)}`} />}
        {quote.selectedAddons.map((a, i) => <PriceRow key={i} label={`${a.icon} ${a.label}`} value={`+${fmt(a.cost, currency)}`} />)}
        {quote.lineItemTotal > 0 && <PriceRow label="Line items" value={`+${fmt(quote.lineItemTotal, currency)}`} />}
        <Divider style={{ margin: "10px 0" }} />
        <PriceRow label="Subtotal" value={fmt(quote.subtotal, currency)} bold />
        {quote.discount > 0 && <PriceRow label={`Discount (${quote.discountPct}%)`} value={`−${fmt(quote.discount, currency)}`} color={C.success} />}
        {quote.gst > 0 && <PriceRow label="GST (18%)" value={`+${fmt(quote.gst, currency)}`} />}
        <Divider style={{ margin: "10px 0" }} />
        <PriceRow label="Total" value={fmt(quote.total, currency)} bold big />
      </Card>

      {/* Payment schedule */}
      {showPayment && (
        <Card style={{ marginBottom: 14 }}>
          <CardTitle>Payment Schedule</CardTitle>
          <div className="grid-2-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div style={{ background: C.base, borderRadius: 8, padding: 14, textAlign: "center", border: `1px solid ${C.surfaceBorder}` }}>
              <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 4 }}>Advance ({quote.advancePct}%)</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: C.success, fontVariantNumeric: "tabular-nums" }}>{fmt(quote.advanceAmount, currency)}</div>
            </div>
            <div style={{ background: C.base, borderRadius: 8, padding: 14, textAlign: "center", border: `1px solid ${C.surfaceBorder}` }}>
              <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 4 }}>On Delivery ({100 - quote.advancePct}%)</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: C.text, fontVariantNumeric: "tabular-nums" }}>{fmt(quote.remainingAmount, currency)}</div>
            </div>
          </div>
          {upiQrDataUrl && (
            <div style={{
              marginTop: 12, padding: 12, background: C.base, borderRadius: 8,
              border: `1px solid ${C.surfaceBorder}`, display: "flex", alignItems: "center", gap: 14,
            }}>
              <img src={upiQrDataUrl} alt="UPI QR" style={{ width: 84, height: 84, borderRadius: 6, background: "#fff", border: `1px solid ${C.surfaceBorder}`, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: C.text, marginBottom: 2 }}>UPI QR included on PDF</div>
                <div style={{ fontSize: 12, color: C.textSub }}>Pay {fmt(quote.advanceAmount > 0 ? quote.advanceAmount : quote.total, currency)} to <strong>{upiId}</strong></div>
                <div style={{ fontSize: 11, color: C.textMuted, marginTop: 2 }}>Generated offline — zero external calls</div>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Milestones preview */}
      {(answers.milestones || []).length > 0 && (
        <Card style={{ marginBottom: 14 }}>
          <CardTitle>Milestones</CardTitle>
          {answers.milestones.map((m, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: i < answers.milestones.length - 1 ? `1px solid ${C.surfaceBorder}` : "none" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{m.name || `Milestone ${i + 1}`}</div>
                {m.date && <div style={{ fontSize: 11, color: C.textMuted }}>{m.date}</div>}
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.text, fontVariantNumeric: "tabular-nums" }}>{m.amount ? fmt(parseFloat(m.amount), currency) : "—"}</div>
            </div>
          ))}
        </Card>
      )}

      <div style={{ fontSize: 11.5, color: C.textMuted, textAlign: "center", marginBottom: 16 }}>
        Estimate valid {validityDays} days · Final pricing subject to detailed scope
      </div>

      {/* Primary action */}
      <button type="button" onClick={handlePDF} style={{
        width: "100%", padding: 14, borderRadius: 8, border: "none",
        background: C.accent, color: "#fff",
        fontSize: 14.5, fontWeight: 600, cursor: "pointer", marginBottom: 10, fontFamily: "inherit",
      }}>Download PDF</button>

      {/* Share link — client portal */}
      <button type="button" onClick={handleShareLink} style={{
        width: "100%", padding: 12, borderRadius: 8, marginBottom: 10,
        border: `1px solid ${linkCopied ? C.success : C.surfaceBorderHover}`,
        background: linkCopied ? C.successGlow : C.surface,
        color: linkCopied ? C.success : C.text,
        fontSize: 13.5, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
        transition: "all 0.15s",
      }}>
        {linkCopied ? "✓ Link copied! Send it to your client" : "Copy Client Portal Link"}
      </button>
      {linkError && (
        <div style={{ fontSize: 11.5, color: C.danger, textAlign: "center", marginBottom: 10 }}>
          {linkError}
        </div>
      )}
      {linkCopied && (
        <div style={{ fontSize: 11, color: C.textMuted, textAlign: "center", marginBottom: 10, marginTop: -4 }}>
          Client opens the link → sees the quote → clicks Accept or Decline
        </div>
      )}

      <div className="grid-2-col button-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
        <Btn onClick={handleWhatsApp} variant="ghost" style={{ borderColor: "rgba(21,128,61,0.35)", color: C.success, padding: 12, width: "100%" }}>WhatsApp</Btn>
        <Btn onClick={handleEmail} variant="ghost" style={{ padding: 12, width: "100%" }}>Email</Btn>
        <Btn onClick={handleCopy} variant="ghost" style={{ color: copied ? C.success : C.textSub, padding: 12, width: "100%" }}>{copied ? "✓ Copied!" : "Copy Text"}</Btn>
        <Btn onClick={handleSave} variant="ghost" style={{ color: saved ? C.success : C.textSub, padding: 12, width: "100%" }}>{saved ? "✓ Saved!" : "Save to History"}</Btn>
      </div>

      <Btn onClick={onNew} variant="outline" style={{ width: "100%", padding: 12 }}>+ New Quote</Btn>
    </div>
  );
}