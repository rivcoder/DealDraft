import { SectionTitle, Card, CardTitle, TextInput, TextArea, Slider, C } from "../components/UI";
import { getValidityDate, generateQuoteId } from "../utils/calculate";

export default function QuoteNotes({ answers, setAnswers }) {
  const set = (k, v) => setAnswers(a => ({ ...a, [k]: v }));
  const validityDays = answers.validityDays ?? 30;
  const validUntilPreview = getValidityDate(validityDays);

  return (
    <div>
      <SectionTitle sub="Customize reference ID, validity window, and client-facing intro notes">
        Notes & Validity
      </SectionTitle>

      <Card style={{ marginBottom: 14 }}>
        <CardTitle>Quote Reference & Validity</CardTitle>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
            <div style={{ flex: 1 }}>
              <TextInput
                label="Quote ID / Reference Number"
                value={answers.quoteId || ""}
                onChange={v => set("quoteId", v)}
                placeholder="Auto-generated on export (e.g. QG-2026-01)"
              />
            </div>
            <button
              type="button"
              onClick={() => set("quoteId", generateQuoteId())}
              style={{
                padding: "10px 14px", borderRadius: 8,
                border: `1px solid ${C.surfaceBorder}`, background: C.surfaceHigh,
                color: C.text, fontSize: 12.5, fontWeight: 600,
                cursor: "pointer", fontFamily: "inherit", flexShrink: 0,
              }}
            >
              Generate ID
            </button>
          </div>

          <Slider
            label="Quote Valid For"
            value={validityDays}
            onChange={v => set("validityDays", v)}
            min={7} max={90} step={1}
            format={v => `${v} days`}
            sublabel={`Expires on ${validUntilPreview}`}
          />
        </div>
      </Card>

      <Card style={{ marginBottom: 14 }}>
        <CardTitle>Client Cover Note</CardTitle>
        <TextArea
          label="Personal message / executive summary (shown on PDF & Client Portal)"
          value={answers.notes || ""}
          onChange={v => set("notes", v)}
          placeholder="e.g. Thank you for the opportunity to work together. Below is our tailored proposal covering scope, timeline, and investment..."
          rows={4}
        />
      </Card>

      <Card>
        <CardTitle>Internal Notes (Private)</CardTitle>
        <TextArea
          label="Private reminders (never shown on PDF or Client Portal)"
          value={answers.internalNotes || ""}
          onChange={v => set("internalNotes", v)}
          placeholder="e.g. Client prefers WhatsApp follow-ups; offered 10% loyalty discount..."
          rows={3}
          hint="Stored locally with drafts and history — hidden from client exports."
        />
      </Card>
    </div>
  );
}
