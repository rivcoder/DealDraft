import { SectionTitle, TextInput, Card, CardTitle, C } from "../components/UI";
import { validateEmail, validatePhone } from "../utils/calculate";
import { MODE_NAV_LABELS } from "../data/pricingLoader";

export default function ClientInfo({ answers, setAnswers }) {
  const set = (k, v) => setAnswers(a => ({ ...a, [k]: v }));
  const mode = answers.mode || "freelancer";
  const navInfo = MODE_NAV_LABELS[mode] || MODE_NAV_LABELS.freelancer;
  const errors = {
    clientEmail: validateEmail(answers.clientEmail),
    clientPhone: validatePhone(answers.clientPhone),
  };

  return (
    <div>
      <SectionTitle sub="Who is this quote for?">{navInfo.client}</SectionTitle>

      <Card style={{ marginBottom: 14 }}>
        <CardTitle>Client Details</CardTitle>
        <div className="grid-2-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <TextInput
            label="Client Name" value={answers.clientName || ""}
            onChange={v => set("clientName", v)} placeholder="Rahul Sharma"
          />
          <TextInput
            label="Company Name" value={answers.clientCompany || ""}
            onChange={v => set("clientCompany", v)} placeholder="Rahul Enterprises"
          />
          <TextInput
            label="Email" value={answers.clientEmail || ""}
            onChange={v => set("clientEmail", v)} placeholder="rahul@company.com"
            type="email" error={answers.clientEmail ? errors.clientEmail : null}
          />
          <TextInput
            label="Phone" value={answers.clientPhone || ""}
            onChange={v => set("clientPhone", v)} placeholder="+91 98765 43210"
            error={answers.clientPhone ? errors.clientPhone : null}
          />
          <TextInput
            label="Client GSTIN (optional)" value={answers.clientGst || ""}
            onChange={v => set("clientGst", v.toUpperCase())} placeholder="27AABCU9603R1ZM"
            hint="Shown on PDF & Client Portal if filled"
          />
        </div>
      </Card>

      <div style={{ fontSize: 12, color: C.textMuted, padding: "10px 14px", background: C.surfaceHigh, borderRadius: 8, border: `1px solid ${C.surfaceBorder}` }}>
        All fields are optional — only filled fields appear on the PDF.
      </div>
    </div>
  );
}