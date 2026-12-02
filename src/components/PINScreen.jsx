import { useState } from "react";
import logo from "../quotelogo.png";
import { setPIN, verifyPIN, clearPIN } from "../utils/calculate";
import { C } from "./UI";

const ff = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

function FullPageWrapper({ children }) {
  return (
    <div style={{
      minHeight: "100vh", background: C.base,
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "32px 20px", fontFamily: ff,
    }}>
      <div style={{ width: "100%", maxWidth: 320, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {children}
      </div>
    </div>
  );
}

function PINDots({ length, filled, shake }) {
  return (
    <div style={{
      display: "flex", gap: 14, justifyContent: "center", margin: "24px 0",
      transform: shake ? "translateX(6px)" : "none",
      transition: "transform 0.05s",
    }}>
      {Array.from({ length }).map((_, i) => (
        <div key={i} style={{
          width: 13, height: 13, borderRadius: "50%",
          background: i < filled ? C.accent : "transparent",
          border: `2px solid ${i < filled ? C.accent : C.surfaceBorderHover}`,
          transition: "all 0.15s",
        }} />
      ))}
    </div>
  );
}

function PINPad({ onPress }) {
  const keys = ["1","2","3","4","5","6","7","8","9","","0","⌫"];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, width: "100%" }}>
      {keys.map((k, i) => (
        <button type="button" key={i} onClick={() => k && onPress(k)} disabled={!k} style={{
          height: 56, borderRadius: 9,
          border: k ? `1px solid ${C.surfaceBorder}` : "none",
          background: k ? C.surface : "transparent",
          color: k === "⌫" ? C.textMuted : C.text,
          fontSize: k === "⌫" ? 19 : 21, fontWeight: k === "⌫" ? 400 : 500,
          cursor: k ? "pointer" : "default",
          fontFamily: ff, opacity: k ? 1 : 0,
          transition: "background 0.1s, transform 0.08s",
        }}
        onMouseDown={e => { if (k) { e.currentTarget.style.background = C.surfaceHigh; e.currentTarget.style.transform = "scale(0.96)"; } }}
        onMouseUp={e => { if (k) { e.currentTarget.style.background = C.surface; e.currentTarget.style.transform = "scale(1)"; } }}
        >
          {k}
        </button>
      ))}
    </div>
  );
}

export function CreatePIN({ onDone }) {
  const [step, setStep]     = useState("create");
  const [first, setFirst]   = useState("");
  const [second, setSecond] = useState("");
  const [error, setError]   = useState("");
  const current = step === "create" ? first : second;

  const handlePress = (k) => {
    setError("");
    const val  = step === "create" ? first : second;
    const setF = step === "create" ? setFirst : setSecond;
    if (k === "⌫") { setF(val.slice(0, -1)); return; }
    if (val.length >= 4) return;
    const next = val + k;
    setF(next);
    if (next.length === 4) {
      setTimeout(async () => {
        if (step === "create") { setStep("confirm"); }
        else if (next === first) { await setPIN(first); onDone(); }
        else { setError("PINs don't match — try again."); setFirst(""); setSecond(""); setStep("create"); }
      }, 260);
    }
  };

  return (
    <FullPageWrapper>
      <div style={{
        width: 52, height: 52, borderRadius: 12, marginBottom: 22,
        overflow: "hidden",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <img src={logo} alt="DealDraft" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>

      <div style={{ fontSize: 21, fontWeight: 700, color: C.text, textAlign: "center", marginBottom: 6, letterSpacing: -0.4 }}>
        {step === "create" ? "Create a PIN" : "Confirm PIN"}
      </div>
      <div style={{ fontSize: 13, color: C.textMuted, textAlign: "center", marginBottom: 4 }}>
        {step === "create" ? "Set a 4-digit PIN to lock your quotes" : "Re-enter your PIN to confirm"}
      </div>

      <PINDots length={4} filled={current.length} />
      {error && (
        <div style={{
          fontSize: 12, color: C.danger, marginBottom: 14, textAlign: "center",
          background: C.dangerGlow, padding: "6px 14px", borderRadius: 6,
          border: `1px solid rgba(220,38,38,0.2)`,
        }}>{error}</div>
      )}

      <PINPad onPress={handlePress} />

      <button type="button" onClick={onDone} style={{
        marginTop: 22, background: "transparent", border: "none",
        color: C.textMuted, fontSize: 13, cursor: "pointer", fontFamily: ff,
        textDecoration: "underline", textDecorationColor: C.surfaceBorderHover,
      }}>
        Skip for now
      </button>
    </FullPageWrapper>
  );
}

export function EnterPIN({ onSuccess }) {
  const [input, setInput]       = useState("");
  const [error, setError]       = useState("");
  const [shake, setShake]       = useState(false);
  const [attempts, setAttempts] = useState(0);

  const handlePress = (k) => {
    setError("");
    if (k === "⌫") { setInput(p => p.slice(0, -1)); return; }
    if (input.length >= 4) return;
    const next = input + k;
    setInput(next);
    if (next.length === 4) {
      setTimeout(async () => {
        const ok = await verifyPIN(next);
        if (ok) { onSuccess(); return; }
        const n = attempts + 1;
        setAttempts(n);
        setShake(true); setTimeout(() => setShake(false), 400);
        setInput("");
        setError(n >= 5 ? "Too many attempts." : `Incorrect PIN. ${5 - n} attempt${5 - n !== 1 ? "s" : ""} left.`);
      }, 180);
    }
  };

  return (
    <FullPageWrapper>
      <div style={{
        width: 52, height: 52, borderRadius: 12, marginBottom: 22,
        overflow: "hidden",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <img src={logo} alt="DealDraft" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>

      <div style={{ fontSize: 21, fontWeight: 700, color: C.text, textAlign: "center", marginBottom: 6, letterSpacing: -0.4 }}>
        Welcome back
      </div>
      <div style={{ fontSize: 13, color: C.textMuted, textAlign: "center", marginBottom: 4 }}>
        Enter your PIN to unlock DealDraft
      </div>

      <PINDots length={4} filled={input.length} shake={shake} />
      {error && (
        <div style={{
          fontSize: 12, color: C.danger, marginBottom: 14, textAlign: "center",
          background: C.dangerGlow, padding: "6px 14px", borderRadius: 6,
          border: `1px solid rgba(220,38,38,0.2)`,
        }}>{error}</div>
      )}

      <PINPad onPress={handlePress} />

      {attempts >= 5 && (
        <button type="button" onClick={() => { clearPIN(); window.location.reload(); }} style={{
          marginTop: 20, background: "transparent",
          border: `1px solid rgba(220,38,38,0.3)`, color: C.danger,
          fontSize: 12, cursor: "pointer", fontFamily: ff,
          padding: "7px 16px", borderRadius: 7,
        }}>
          Reset PIN
        </button>
      )}
    </FullPageWrapper>
  );
}
