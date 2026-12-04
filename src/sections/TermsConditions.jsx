import { useState } from "react";
import { SectionTitle, TextArea, Card, CardTitle, Btn, Toggle, C } from "../components/UI";
import { MODE_NAV_LABELS } from "../data/pricingLoader";

const DEFAULT_TERMS = (answers, profile) => {
  const mode = answers.mode || "freelancer";
  const freelancer = profile?.company || profile?.name || answers.freelancerName || "The Service Provider";
  const extra = answers.extraRevisionCost ? `₹${Number(answers.extraRevisionCost).toLocaleString("en-IN")}` : "an agreed rate";
  const revisions = answers.revisions || "2";
  const late = answers.latePaymentCharge ? `${answers.latePaymentCharge}%` : "2%";
  const grace = answers.latePaymentGrace ? `${answers.latePaymentGrace} days` : "3 days";

  if (mode === "business" || mode === "consultant") {
    return `1. CONSULTING SCOPE & ADVISORY
Services rendered by ${freelancer} are advisory and strategy-focused. Deliverables, duration, and workshops are strictly limited to the agreed quotation.

2. PAYMENT TERMS & SCHEDULE
Payment must be cleared as per the agreed schedule. ${freelancer} reserves the right to pause advisory sessions or delay final reports if payments are overdue.

3. CONFIDENTIALITY & PROPRIETARY DATA
Both parties agree to treat all business strategies, data, financial details, and trade secrets as strictly confidential.

4. SESSION CANCELLATION & RESCHEDULING
Advisory sessions or workshops must be rescheduled with at least 24 hours prior written notice. Uncancelled or last-minute cancellations will be billed at full rate.

5. INTELLECTUAL PROPERTY & WORK PRODUCTS
Frameworks, workshop slides, and reports created by ${freelancer} transfer for client internal usage upon full payment. Preliminary materials remain the property of ${freelancer}.

6. CLIENT RESPONSIBILITIES & STAKEHOLDER ACCESS
Timely access to stakeholders, organizational data, and approvals is required. Delays in client feedback will extend delivery timelines accordingly.

7. LIMITATION OF LIABILITY
Advisory recommendations are provided based on professional expertise. Commercial execution and business outcomes remain the sole responsibility of the client.

8. GOVERNING LAW
Any disputes will first be resolved amicably. This agreement is governed by the laws of India.`;
  }

  if (mode === "contractor") {
    return `1. SCOPE OF WORK & SPECIFICATIONS
All construction, interior, or civil work will be executed strictly as per the drawings, specifications, and scope detailed in this quotation.

2. MATERIALS & MARKET PRICE VARIATIONS
Materials will conform to the selected package quality (Economy, Standard, or Premium). Price variations in key raw materials (cement, steel, tiles) exceeding 5% will be adjusted mutually.

3. PAYMENT & MILESTONE STAGES
Payments are linked to defined site milestones as per schedule. Mobilization advance is non-refundable once site setup and material ordering commence.

4. SITE ACCESS, WATER & POWER
The client must provide unobstructed site access, continuous water, and electricity supply. Local municipal permits and approvals are the responsibility of the client unless explicitly contracted.

5. REVISIONS & SITE CHANGE ORDERS
Any layout modifications, structural changes, or material upgrades requested after work commences require a signed Change Order specifying cost and timeline extension.

6. DELAYS & WEATHER
${freelancer} is not responsible for site delays caused by adverse weather, unviable site conditions, delayed client selections, or external supply chain disruptions.

7. WORKMANSHIP WARRANTY
A warranty period of 6 months covers structural and execution defects from handover date. Damage due to misuse, unauthorized alterations, or third-party interference is excluded.

8. GOVERNING LAW
This agreement is governed by the laws of India.`;
  }

  if (mode === "product") {
    return `1. PRODUCT SPECIFICATIONS & ORDER QUANTITY
Products and quantities ordered are detailed in this quotation. Orders are manufactured or fulfilled based on approved specifications or trial samples.

2. PRICING & PAYMENT TERMS
Quoted prices are valid for 30 days. Advance or full payment as specified must be cleared prior to dispatch or custom production.

3. SHIPPING, DELIVERY & INSURANCE
Estimated delivery dates are provided in good faith. Shipping charges, freight insurance, and transit terms are detailed separately or billed at actuals.

4. INSPECTION & DEFECT REPORTING
The client must inspect shipments within 48 hours of delivery. Damaged units, shortages, or manufacturing defects must be reported in writing with photo evidence.

5. RETURNS & REFUNDS
Custom-branded, bulk wholesale, or digital products are non-refundable once production or delivery commences. Standard items require prior written return authorization.

6. DIGITAL PRODUCT LICENSING (IF APPLICABLE)
For digital products or software licenses, purchase grants a non-transferable, non-exclusive license for designated use only. Redistribution or resale is prohibited.

7. LIMITATION OF LIABILITY
${freelancer}'s total liability for defective products is strictly limited to replacement of defective units or refund of their net purchase price.

8. GOVERNING LAW
This agreement is governed by the laws of India.`;
  }

  if (mode === "events") {
    return `1. EVENT SCOPE & COVERAGE
${freelancer} will provide event services, crew, equipment, or catering strictly as detailed in this quotation for the agreed event date(s) and venue.

2. BOOKING DEPOSIT & DATE LOCK
Event dates are confirmed only upon receipt of the booking advance. Remaining balance must be cleared prior to or on the event date as per the payment schedule.

3. GUEST COUNT, OVERTIME & ADD-ONS
Final guest counts (for catering/seating) must be confirmed at least 5 days before the event. Extra hours, additional guests, or last-minute setup changes will be billed separately.

4. VENUE ACCESS, POWER & PERMITS
The client/host is responsible for venue entry permissions, power supply, vendor meals (for full-day crews), and any local sound/event permits.

5. CANCELLATION & RESCHEDULING
Booking advances are non-refundable in case of client cancellation. Date rescheduling is subject to crew/vendor availability with at least 14 days prior notice.

6. WEATHER & FORCE MAJEURE
${freelancer} is not liable for delays, outdoor setup changes, or disruptions caused by rain, natural events, venue restrictions, or circumstances beyond reasonable control.

7. MEDIA & DELIVERY TIMELINES (IF APPLICABLE)
Edited photos/videos will be delivered within the agreed timeline after final balance settlement. Raw footage is delivered only if explicitly included.

8. GOVERNING LAW
This agreement is governed by the laws of India.`;
  }

  if (mode === "agency") {
    return `1. CAMPAIGN SCOPE & DELIVERABLES
${freelancer} will execute campaign deliverables, creative assets, and marketing services as outlined in this quotation.

2. RETAINER & MEDIA SPEND
Retainer fees are payable in advance on the 1st of each billing cycle. Ad spend, media buying, and third-party vendor charges are paid directly by the client or funded in advance.

3. REVISIONS & CREATIVE APPROVALS
Included revision rounds apply per deliverable. Approvals must be communicated within 3 business days of presentation.

4. INTELLECTUAL PROPERTY & BRAND ASSETS
Final approved campaign assets transfer to the client upon full payment. Unused concepts, raw drafts, and working files remain agency property.

5. THIRD-PARTY FEES
Hosting, domain, API fees, ad network charges, and stock media licenses are third-party expenses and not included in agency service fees.

6. TERMINATION
Either party may terminate ongoing retainers with 30 days written notice. All work completed up to termination date will be invoiced and due immediately.

7. GOVERNING LAW
This agreement is governed by the laws of India.`;
  }

  return `1. REVISIONS
The client is entitled to ${revisions === "unlimited" ? "unlimited" : revisions} round(s) of revisions as included in this quote. Any revisions beyond this will be charged at ${extra} per round.

2. PAYMENT
Payment must be made as per the schedule outlined in this quotation. ${freelancer} reserves the right to pause or stop work if payments are delayed.

3. LATE PAYMENT
A late payment fee of ${late} per week will be applied on invoices unpaid beyond ${grace} of the due date.

4. CANCELLATION
If the client cancels after work has begun, all completed work will be billed at the agreed rate. The advance payment is non-refundable.

5. INTELLECTUAL PROPERTY
All intellectual property rights for the final deliverables transfer to the client only upon receipt of full payment. Work-in-progress files remain the property of ${freelancer}.

6. CONFIDENTIALITY
Both parties agree to keep all project details, pricing, and communications confidential and not disclose them to third parties without written consent.

7. SCOPE
Work is limited to what is described in this quotation. Any additional features or changes outside the agreed scope will require a separate quotation.

8. DELIVERY
Estimated delivery dates are subject to timely client feedback and approval. Delays caused by the client will not be the responsibility of ${freelancer}.

9. DISPUTES
Any disputes will first be attempted to be resolved amicably. This agreement is governed by the laws of India.`;
};

export default function TermsConditions({ answers, setAnswers, profile }) {
  const set = (k, v) => setAnswers(a => ({ ...a, [k]: v }));
  const [resetConfirm, setResetConfirm] = useState(false);

  const handleReset = () => {
    if (resetConfirm) {
      set("termsText", DEFAULT_TERMS(answers, profile));
      setResetConfirm(false);
    } else {
      setResetConfirm(true);
      setTimeout(() => setResetConfirm(false), 3000);
    }
  };

  // Auto-populate if empty
  const terms = answers.termsText !== undefined
    ? answers.termsText
    : DEFAULT_TERMS(answers, profile);

  const mode = answers.mode || "freelancer";
  const navInfo = MODE_NAV_LABELS[mode] || MODE_NAV_LABELS.freelancer;

  return (
    <div>
      <SectionTitle sub={navInfo.termsSub}>{navInfo.terms}</SectionTitle>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <CardTitle>Contract Terms</CardTitle>
          <Btn onClick={handleReset} variant={resetConfirm ? "danger" : "ghost"} style={{ fontSize: 11, padding: "5px 12px" }}>
            {resetConfirm ? "Tap to reset" : "↺ Reset to default"}
          </Btn>
        </div>
        <TextArea
          value={terms}
          onChange={v => set("termsText", v)}
          rows={18}
          hint="Auto-filled template clauses — edit freely for each client. Provided as templates only, not legal advice."
        />
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <CardTitle>Additional Policies</CardTitle>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <TextArea
            label="Cancellation Policy (optional)"
            value={answers.cancellationPolicy || ""}
            onChange={v => set("cancellationPolicy", v)}
            placeholder="e.g. 50% of remaining balance due if cancelled after design phase..."
            rows={3}
          />
          <TextArea
            label="Confidentiality Clause (optional)"
            value={answers.confidentialityClause || ""}
            onChange={v => set("confidentialityClause", v)}
            placeholder="e.g. Both parties agree not to disclose project details..."
            rows={3}
          />
        </div>
      </Card>

      {/* Approval */}
      <Card>
        <CardTitle>Client Approval</CardTitle>
        <Toggle
          label="Include approval section on PDF"
          sublabel="Adds a signature/date line at the bottom of the PDF"
          checked={answers.includeApproval !== false}
          onChange={v => set("includeApproval", v)}
        />
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted, lineHeight: 1.6, padding: "10px 14px", background: C.surfaceHigh, borderRadius: 8, border: `1px solid ${C.surfaceBorder}` }}>
          The approval section includes client name, date, and a signature line. For legally binding contracts, consider a proper eSign service like DocuSign or SignNow.
        </div>
      </Card>
    </div>
  );
}