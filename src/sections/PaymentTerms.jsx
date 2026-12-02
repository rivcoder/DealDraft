import { SectionTitle, Card, CardTitle, Slider, CheckboxGroup, TextInput, C } from "../components/UI";
import { fmt, calculateQuote } from "../utils/calculate";
import { MODE_NAV_LABELS } from "../data/pricingLoader";

const PAYMENT_METHODS = [
  { value: "upi",    label: "UPI",           icon: "📲" },
  { value: "bank",   label: "Bank Transfer", icon: "🏦" },
  { value: "paypal", label: "PayPal",        icon: "💙" },
  { value: "stripe", label: "Stripe",        icon: "💳" },
  { value: "cash",   label: "Cash",          icon: "💵" },
  { value: "cheque", label: "Cheque",        icon: "📄" },
];

export default function PaymentTerms({ answers, setAnswers }) {
  const set = (k, v) => setAnswers(a => ({ ...a, [k]: v }));
  const mode = answers.mode || "freelancer";
  const navInfo = MODE_NAV_LABELS[mode] || MODE_NAV_LABELS.freelancer;
  const quote       = calculateQuote(answers);
  const currency    = answers.currency || "INR";
  const advancePct  = answers.advancePct ?? 50;
  const advanceAmt  = quote ? quote.total * (advancePct / 100) : 0;
  const remainAmt   = quote ? quote.total - advanceAmt : 0;

  return (
    <div>
      <SectionTitle sub={navInfo.paymentSub}>{navInfo.payment}</SectionTitle>

      {/* Advance split */}
      <Card style={{ marginBottom: 16 }}>
        <CardTitle>Payment Schedule</CardTitle>
        <Slider
          label="Advance Payment"
          value={advancePct}
          onChange={v => set("advancePct", v)}
          min={0} max={100} step={5}
          format={v => `${v}%`}
          sublabel="Percentage due before work begins"
        />

        {quote && (
          <div className="grid-2-col" style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {/* Advance */}
            <div style={{
              background: C.base,
              borderRadius: 8, padding: 14,
              border: `1px solid ${C.surfaceBorder}`, textAlign: "center",
            }}>
              <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.6 }}>
                Advance ({advancePct}%)
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: C.success, letterSpacing: -0.4, fontVariantNumeric: "tabular-nums" }}>
                {fmt(advanceAmt, currency)}
              </div>
              <div style={{ fontSize: 11, color: C.textMuted, marginTop: 4 }}>Due before work starts</div>
            </div>
            {/* Remaining */}
            <div style={{
              background: C.base,
              borderRadius: 8, padding: 14,
              border: `1px solid ${C.surfaceBorder}`, textAlign: "center",
            }}>
              <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.6 }}>
                Remaining ({100 - advancePct}%)
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: C.text, letterSpacing: -0.4, fontVariantNumeric: "tabular-nums" }}>
                {fmt(remainAmt, currency)}
              </div>
              <div style={{ fontSize: 11, color: C.textMuted, marginTop: 4 }}>Due on delivery</div>
            </div>
          </div>
        )}

        <div style={{ marginTop: 14 }}>
          <TextInput
            label="Payment Due (days after invoice)"
            value={answers.paymentDueDays || ""}
            onChange={v => set("paymentDueDays", v)}
            placeholder="e.g. 7"
            type="number"
            hint="Client must pay within this many days of invoice"
          />
        </div>
      </Card>

      {/* Methods */}
      <Card style={{ marginBottom: 16 }}>
        <CardTitle>Accepted Payment Methods</CardTitle>
        <CheckboxGroup
          options={PAYMENT_METHODS}
          selected={answers.paymentMethods || []}
          onChange={v => set("paymentMethods", v)}
        />
        <div style={{ marginTop: 14 }}>
          <TextInput
            label="UPI ID / Bank Details (shown on PDF)"
            value={answers.paymentDetails || ""}
            onChange={v => set("paymentDetails", v)}
            placeholder="yourname@upi or Account: 1234567890, IFSC: HDFC0001234"
          />
        </div>
      </Card>

      {/* Late payment */}
      <Card>
        <CardTitle>Late Payment Charge</CardTitle>
        <div className="grid-2-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <TextInput
            label="Charge (%)"
            value={answers.latePaymentCharge || ""}
            onChange={v => set("latePaymentCharge", v)}
            placeholder="e.g. 2"
            type="number"
            hint="% charged per week/month after due date"
          />
          <TextInput
            label="Grace Period (days)"
            value={answers.latePaymentGrace || ""}
            onChange={v => set("latePaymentGrace", v)}
            placeholder="e.g. 3"
            type="number"
            hint="Days before late fee kicks in"
          />
        </div>
      </Card>
    </div>
  );
}