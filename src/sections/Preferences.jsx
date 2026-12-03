import { useState } from "react";
import { SectionTitle, Card, CardTitle, Toggle, Slider, SelectInput, TextInput, Btn, C } from "../components/UI";
import { SECURITY_QUESTIONS } from "../components/PINScreen";
import {
  loadPreferences,
  savePreferences,
  getPIN,
  setPIN,
  clearPIN,
  getRecoveryQuestion,
  setRecoveryQuestion,
  clearRecoveryQuestion,
} from "../utils/calculate";

export default function Preferences({ answers, setAnswers }) {
  const [prefs, setPrefs] = useState(() => loadPreferences());
  const [saved, setSaved] = useState(false);

  const [hasPin, setHasPin] = useState(() => !!getPIN());
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  const existingQ = getRecoveryQuestion();
  const isPreset = existingQ && SECURITY_QUESTIONS.some(q => q.value === existingQ);
  const [selectedQ, setSelectedQ] = useState(existingQ ? (isPreset ? existingQ : "__custom__") : SECURITY_QUESTIONS[0].value);
  const [customQ, setCustomQ] = useState(existingQ && !isPreset ? existingQ : "");
  const [recAnswer, setRecAnswer] = useState("");
  const [pinMsg, setPinMsg] = useState({ type: "", text: "" });

  const updatePref = (k, v) => {
    const next = { ...prefs, [k]: v };
    setPrefs(next);
    savePreferences(next);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const applyToCurrent = () => {
    setAnswers(a => ({
      ...a,
      currency: prefs.currency,
      includeGst: prefs.includeGst,
      advancePct: prefs.advancePct,
      validityDays: prefs.validityDays,
    }));
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const handleSetPin = async () => {
    setPinMsg({ type: "", text: "" });
    if (!/^\d{4}$/.test(newPin)) {
      setPinMsg({ type: "error", text: "PIN must be exactly 4 digits." });
      return;
    }
    if (newPin !== confirmPin) {
      setPinMsg({ type: "error", text: "PINs do not match." });
      return;
    }

    const questionText = selectedQ === "__custom__" ? customQ.trim() : selectedQ;
    const hasExistingRecovery = !!getRecoveryQuestion();

    if (!hasExistingRecovery && (!questionText || recAnswer.trim().length < 2)) {
      setPinMsg({ type: "error", text: "Please set a security question and answer (min 2 characters) for PIN recovery." });
      return;
    }
    if (recAnswer.trim()) {
      if (!questionText) {
        setPinMsg({ type: "error", text: "Please enter a security question." });
        return;
      }
      await setRecoveryQuestion(questionText, recAnswer.trim());
    }

    await setPIN(newPin);
    setHasPin(true);
    setNewPin("");
    setConfirmPin("");
    setRecAnswer("");
    setPinMsg({ type: "success", text: "App PIN and recovery settings updated." });
  };

  const handleRemovePin = () => {
    clearPIN();
    clearRecoveryQuestion();
    setHasPin(false);
    setNewPin("");
    setConfirmPin("");
    setRecAnswer("");
    setPinMsg({ type: "success", text: "PIN lock and recovery question removed." });
  };

  return (
    <div>
      <SectionTitle sub="Configure default quote settings and app lock security">
        Preferences & PIN
      </SectionTitle>

      {/* Default quote settings */}
      <Card style={{ marginBottom: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <CardTitle>Default Quote Settings</CardTitle>
          {saved && <span style={{ fontSize: 12, color: C.success, fontWeight: 600 }}>✓ Saved</span>}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: C.textSub, marginBottom: 6 }}>
              Default Currency
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {[
                { id: "INR", label: "₹ Indian Rupee (INR)" },
                { id: "USD", label: "$ US Dollar (USD)" },
              ].map(cur => {
                const isCur = prefs.currency === cur.id;
                return (
                  <button
                    type="button"
                    key={cur.id}
                    onClick={() => updatePref("currency", cur.id)}
                    style={{
                      padding: "10px 12px", borderRadius: 8, cursor: "pointer",
                      border: `1.5px solid ${isCur ? C.accent : C.surfaceBorder}`,
                      background: isCur ? C.accent : C.surface,
                      color: isCur ? "#FFFFFF" : C.textSub,
                      fontSize: 13, fontWeight: 600, fontFamily: "inherit",
                    }}
                  >
                    {cur.label}
                  </button>
                );
              })}
            </div>
          </div>

          <Toggle
            label="Include GST (18%) by default"
            sublabel="Automatically enabled whenever you start a new quote"
            checked={!!prefs.includeGst}
            onChange={v => updatePref("includeGst", v)}
          />

          <Slider
            label="Default Advance Payment"
            value={prefs.advancePct ?? 50}
            onChange={v => updatePref("advancePct", v)}
            min={0} max={100} step={5}
            format={v => `${v}%`}
          />

          <Slider
            label="Default Quote Validity"
            value={prefs.validityDays ?? 30}
            onChange={v => updatePref("validityDays", v)}
            min={7} max={90} step={1}
            format={v => `${v} days`}
          />
        </div>

        <div style={{ marginTop: 16 }}>
          <Btn onClick={applyToCurrent} variant="outline" style={{ width: "100%" }}>
            Apply defaults to current quote
          </Btn>
        </div>
      </Card>

      {/* PIN Security */}
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <CardTitle>App Lock PIN & Recovery</CardTitle>
          <span style={{
            fontSize: 11, fontWeight: 600,
            color: hasPin ? C.success : C.textMuted,
            background: hasPin ? C.successGlow : C.surfaceHigh,
            padding: "3px 8px", borderRadius: 5,
          }}>
            {hasPin ? "PIN Active" : "Not Set"}
          </span>
        </div>

        <div className="grid-2-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          <TextInput
            label={hasPin ? "New 4-Digit PIN" : "Create 4-Digit PIN"}
            type="password"
            value={newPin}
            onChange={v => setNewPin(v.replace(/\D/g, "").slice(0, 4))}
            placeholder="••••"
          />
          <TextInput
            label="Confirm PIN"
            type="password"
            value={confirmPin}
            onChange={v => setConfirmPin(v.replace(/\D/g, "").slice(0, 4))}
            placeholder="••••"
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 12 }}>
          <SelectInput
            label="Security Question (for PIN reset)"
            value={selectedQ}
            onChange={setSelectedQ}
            options={SECURITY_QUESTIONS}
          />
          {selectedQ === "__custom__" && (
            <TextInput
              label="Custom Question"
              value={customQ}
              onChange={setCustomQ}
              placeholder="e.g. What was my first client's name?"
            />
          )}
          <TextInput
            label={getRecoveryQuestion() ? "New Answer (leave blank to keep existing)" : "Security Answer"}
            value={recAnswer}
            onChange={setRecAnswer}
            placeholder="Type your recovery answer"
          />
        </div>

        {pinMsg.text && (
          <div style={{
            fontSize: 12, marginBottom: 12, padding: "8px 12px", borderRadius: 7,
            color: pinMsg.type === "error" ? C.danger : C.success,
            background: pinMsg.type === "error" ? C.dangerGlow : C.successGlow,
          }}>
            {pinMsg.text}
          </div>
        )}

        <div style={{ display: "flex", gap: 10 }}>
          <Btn onClick={handleSetPin} variant="primary" style={{ flex: 1 }}>
            {hasPin ? "Update PIN" : "Enable PIN Lock"}
          </Btn>
          {hasPin && (
            <Btn onClick={handleRemovePin} variant="danger">
              Remove PIN
            </Btn>
          )}
        </div>
      </Card>
    </div>
  );
}
