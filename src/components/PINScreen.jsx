import { useState, useEffect } from "react";
import logo from "../quotelogo.png";
import {
  setPIN,
  verifyPIN,
  setRecoveryQuestion,
  getRecoveryQuestion,
  verifyRecoveryAnswer,
  setPinResetPending,
  resetAccountData,
} from "../utils/calculate";
import { C, SelectInput, TextInput, Btn } from "./UI";

const ff = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const DEV_EMAIL = "rashika.k.jain@gmail.com";

export const SECURITY_QUESTIONS = [
  { value: "What was the name of your first pet?", label: "What was the name of your first pet?" },
  { value: "What city were you born in?", label: "What city were you born in?" },
  { value: "What was the name of your first school?", label: "What was the name of your first school?" },
  { value: "What was your childhood nickname?", label: "What was your childhood nickname?" },
  { value: "What is your favorite book or movie?", label: "What is your favorite book or movie?" },
  { value: "__custom__", label: "Write my own question..." },
];

function FullPageWrapper({ children }) {
  return (
    <div style={{
      minHeight: "100vh", background: C.base,
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "32px 20px", fontFamily: ff,
    }}>
      <div style={{ width: "100%", maxWidth: 340, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {children}
      </div>
    </div>
  );
}

function LogoBadge() {
  return (
    <div style={{
      width: 52, height: 52, borderRadius: 12, marginBottom: 20,
      background: "#FFFFFF", border: `1px solid ${C.surfaceBorder}`,
      overflow: "hidden", padding: 4,
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <img src={logo} alt="DealDraft" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
    </div>
  );
}

function PINDots({ length, filled, shake }) {
  return (
    <div style={{
      display: "flex", gap: 14, justifyContent: "center", margin: "22px 0",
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

function PINPad({ onPress, disabled = false }) {
  const keys = ["1","2","3","4","5","6","7","8","9","","0","⌫"];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, width: "100%" }}>
      {keys.map((k, i) => (
        <button type="button" key={i} onClick={() => !disabled && k && onPress(k)} disabled={!k || disabled} style={{
          height: 56, borderRadius: 9,
          border: k ? `1px solid ${C.surfaceBorder}` : "none",
          background: k ? C.surface : "transparent",
          color: k === "⌫" ? C.textMuted : C.text,
          fontSize: k === "⌫" ? 19 : 21, fontWeight: k === "⌫" ? 400 : 500,
          cursor: !k ? "default" : disabled ? "not-allowed" : "pointer",
          fontFamily: ff, opacity: !k ? 0 : disabled ? 0.4 : 1,
          userSelect: "none", WebkitUserSelect: "none",
          transition: "background 0.1s, transform 0.08s, opacity 0.15s",
        }}
        onMouseDown={e => { if (k && !disabled) { e.currentTarget.style.background = C.surfaceHigh; e.currentTarget.style.transform = "scale(0.96)"; } }}
        onMouseUp={e => { if (k && !disabled) { e.currentTarget.style.background = C.surface; e.currentTarget.style.transform = "scale(1)"; } }}
        >
          {k}
        </button>
      ))}
    </div>
  );
}

export function CreatePIN({ onDone, requireSetup = false }) {
  const [step, setStep]             = useState("create"); // "create" | "confirm" | "question"
  const [first, setFirst]           = useState("");
  const [second, setSecond]         = useState("");
  const [selectedQ, setSelectedQ]   = useState(SECURITY_QUESTIONS[0].value);
  const [customQ, setCustomQ]       = useState("");
  const [answer, setAnswer]         = useState("");
  const [saving, setSaving]         = useState(false);
  const [error, setError]           = useState("");
  const current = step === "create" ? first : second;

  const handlePress = (k) => {
    if (step === "question") return;
    setError("");
    const val  = step === "create" ? first : second;
    const setF = step === "create" ? setFirst : setSecond;
    if (k === "⌫") { setF(val.slice(0, -1)); return; }
    if (val.length >= 4) return;
    const next = val + k;
    setF(next);
    if (next.length === 4) {
      setTimeout(() => {
        if (step === "create") {
          setStep("confirm");
        } else if (next === first) {
          setStep("question");
        } else {
          setError("PINs don't match — try again.");
          setFirst("");
          setSecond("");
          setStep("create");
        }
      }, 240);
    }
  };

  const handleSaveAll = async (e) => {
    e.preventDefault();
    setError("");
    const questionText = selectedQ === "__custom__" ? customQ.trim() : selectedQ;
    if (!questionText) {
      setError("Please enter a security question.");
      return;
    }
    if (answer.trim().length < 2) {
      setError("Please enter an answer (at least 2 characters).");
      return;
    }
    setSaving(true);
    await setPIN(first);
    await setRecoveryQuestion(questionText, answer.trim());
    try {
      localStorage.removeItem("quotegen_pin_lock_until");
      localStorage.removeItem("quotegen_pin_attempts");
    } catch {}
    setSaving(false);
    onDone();
  };

  return (
    <FullPageWrapper>
      <LogoBadge />

      <div style={{ fontSize: 21, fontWeight: 700, color: C.text, textAlign: "center", marginBottom: 6, letterSpacing: -0.4 }}>
        {step === "create"
          ? (requireSetup ? "Set a new PIN" : "Create a PIN")
          : step === "confirm"
            ? "Confirm PIN"
            : "Set a recovery question"}
      </div>
      <div style={{ fontSize: 13, color: C.textMuted, textAlign: "center", marginBottom: 8, lineHeight: 1.5 }}>
        {step === "create"
          ? "Set a 4-digit PIN to lock your quotes"
          : step === "confirm"
            ? "Re-enter your PIN to confirm"
            : "Used to verify your identity if you ever forget your PIN"}
      </div>

      {step !== "question" ? (
        <>
          <PINDots length={4} filled={current.length} />
          {error && (
            <div style={{
              fontSize: 12, color: C.danger, marginBottom: 14, textAlign: "center",
              background: C.dangerGlow, padding: "6px 14px", borderRadius: 6,
              border: `1px solid rgba(220,38,38,0.2)`,
            }}>{error}</div>
          )}

          <PINPad onPress={handlePress} />

          {!requireSetup && (
            <button type="button" onClick={onDone} style={{
              marginTop: 22, background: "transparent", border: "none",
              color: C.textMuted, fontSize: 13, cursor: "pointer", fontFamily: ff,
              textDecoration: "underline", textDecorationColor: C.surfaceBorderHover,
            }}>
              Skip for now
            </button>
          )}
        </>
      ) : (
        <form onSubmit={handleSaveAll} style={{
          width: "100%", background: C.surface, border: `1px solid ${C.surfaceBorder}`,
          borderRadius: 10, padding: 18, marginTop: 10,
          display: "flex", flexDirection: "column", gap: 12,
        }}>
          <SelectInput
            label="Security Question"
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
            label="Your Answer"
            value={answer}
            onChange={setAnswer}
            placeholder="Type your answer (case-insensitive)"
          />

          {error && (
            <div style={{
              fontSize: 12, color: C.danger, textAlign: "center",
              background: C.dangerGlow, padding: "7px 12px", borderRadius: 6,
              border: `1px solid rgba(220,38,38,0.2)`,
            }}>{error}</div>
          )}

          <Btn type="submit" onClick={handleSaveAll} disabled={saving} style={{ width: "100%" }}>
            {saving ? "Saving..." : "Save PIN & Continue"}
          </Btn>

          <button
            type="button"
            onClick={() => { setFirst(""); setSecond(""); setError(""); setStep("create"); }}
            style={{
              background: "transparent", border: "none", color: C.textMuted,
              fontSize: 12, cursor: "pointer", fontFamily: ff,
            }}
          >
            ← Change PIN
          </button>
        </form>
      )}
    </FullPageWrapper>
  );
}

const LOCK_UNTIL_KEY = "quotegen_pin_lock_until";
const ATTEMPTS_KEY   = "quotegen_pin_attempts";
const MAX_ATTEMPTS   = 5;
const LOCK_SECONDS   = 30;

function readPinLockState() {
  try {
    const until = parseInt(localStorage.getItem(LOCK_UNTIL_KEY) || "0", 10) || 0;
    let count = parseInt(localStorage.getItem(ATTEMPTS_KEY) || "0", 10) || 0;
    if (until > 0 && Date.now() >= until) {
      localStorage.removeItem(LOCK_UNTIL_KEY);
      localStorage.removeItem(ATTEMPTS_KEY);
      return { attempts: 0, lockUntil: 0 };
    }
    if (count >= MAX_ATTEMPTS && until === 0) {
      const freshUntil = Date.now() + LOCK_SECONDS * 1000;
      localStorage.setItem(LOCK_UNTIL_KEY, String(freshUntil));
      return { attempts: count, lockUntil: freshUntil };
    }
    return { attempts: count, lockUntil: until };
  } catch {
    return { attempts: 0, lockUntil: 0 };
  }
}

export function EnterPIN({ onSuccess, onVerifiedReset }) {
  const initialLock = readPinLockState();
  const [view, setView]                 = useState("pin"); // "pin" | "recovery"
  const [input, setInput]               = useState("");
  const [shake, setShake]               = useState(false);
  const [attempts, setAttempts]         = useState(initialLock.attempts);
  const [lockUntil, setLockUntil]       = useState(initialLock.lockUntil);
  const [now, setNow]                   = useState(() => Date.now());
  const [error, setError]               = useState(() => {
    if (initialLock.attempts > 0 && initialLock.attempts < MAX_ATTEMPTS) {
      const left = MAX_ATTEMPTS - initialLock.attempts;
      return `Incorrect PIN. ${left} chance${left !== 1 ? "s" : ""} left.`;
    }
    return "";
  });

  // Recovery state
  const savedQuestion                   = getRecoveryQuestion();
  const [recoveryAnswer, setRecAnswer]  = useState("");
  const [recoveryFailed, setRecFailed]  = useState(false);
  const [confirmNewAcc, setConfirmNew]  = useState(false);

  const cooldown = lockUntil > now ? Math.ceil((lockUntil - now) / 1000) : 0;
  const locked = cooldown > 0 || attempts >= MAX_ATTEMPTS;

  useEffect(() => {
    if (lockUntil <= Date.now()) return undefined;
    const id = setInterval(() => {
      const ts = Date.now();
      setNow(ts);
      if (ts >= lockUntil) {
        try {
          localStorage.removeItem(LOCK_UNTIL_KEY);
          localStorage.removeItem(ATTEMPTS_KEY);
        } catch {}
        setLockUntil(0);
        setAttempts(0);
        setError("");
      }
    }, 500);
    return () => clearInterval(id);
  }, [lockUntil]);

  const handlePress = (k) => {
    if (locked) return;
    if (k === "⌫") { setInput(p => p.slice(0, -1)); return; }
    if (input.length >= 4) return;
    const next = input + k;
    setInput(next);
    if (next.length === 4) {
      setTimeout(async () => {
        const ok = await verifyPIN(next);
        if (ok) {
          try {
            localStorage.removeItem(LOCK_UNTIL_KEY);
            localStorage.removeItem(ATTEMPTS_KEY);
          } catch {}
          onSuccess();
          return;
        }
        const n = attempts + 1;
        setAttempts(n);
        try { localStorage.setItem(ATTEMPTS_KEY, String(n)); } catch {}
        setShake(true); setTimeout(() => setShake(false), 400);
        setInput("");
        if (n >= MAX_ATTEMPTS) {
          const until = Date.now() + LOCK_SECONDS * 1000;
          setLockUntil(until);
          setNow(Date.now());
          try { localStorage.setItem(LOCK_UNTIL_KEY, String(until)); } catch {}
          setError("");
        } else {
          const left = MAX_ATTEMPTS - n;
          setError(`Incorrect PIN. ${left} chance${left !== 1 ? "s" : ""} left.`);
        }
      }, 180);
    }
  };

  const handleVerifyRecovery = async () => {
    if (!recoveryAnswer.trim()) return;
    const ok = await verifyRecoveryAnswer(recoveryAnswer);
    if (ok) {
      try {
        localStorage.removeItem(LOCK_UNTIL_KEY);
        localStorage.removeItem(ATTEMPTS_KEY);
      } catch {}
      setPinResetPending(true);
      if (onVerifiedReset) onVerifiedReset();
      return;
    }
    setRecFailed(true);
    setConfirmNew(false);
  };

  const handleCreateNewAccount = () => {
    if (!confirmNewAcc) {
      setConfirmNew(true);
      return;
    }
    resetAccountData();
    window.location.reload();
  };

  const displayError = cooldown > 0
    ? `0 chances left. Try again in ${cooldown}s or click Reset PIN.`
    : error;

  if (view === "recovery") {
    return (
      <FullPageWrapper>
        <LogoBadge />

        <div style={{ fontSize: 21, fontWeight: 700, color: C.text, textAlign: "center", marginBottom: 6, letterSpacing: -0.4 }}>
          Reset PIN
        </div>
        <div style={{ fontSize: 13, color: C.textMuted, textAlign: "center", marginBottom: 16, lineHeight: 1.5 }}>
          {savedQuestion
            ? "Answer your security question to set a new PIN."
            : "No security question was set for this account."}
        </div>

        <div style={{
          width: "100%", background: C.surface, border: `1px solid ${C.surfaceBorder}`,
          borderRadius: 10, padding: 18, display: "flex", flexDirection: "column", gap: 12,
        }}>
          {savedQuestion && (
            <>
              <div style={{
                background: C.base, border: `1px solid ${C.surfaceBorder}`,
                borderRadius: 8, padding: "10px 12px",
              }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>
                  Security Question
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: C.text }}>
                  {savedQuestion}
                </div>
              </div>

              <TextInput
                label="Your Answer"
                value={recoveryAnswer}
                onChange={v => { setRecAnswer(v); setRecFailed(false); }}
                placeholder="Enter your answer"
              />

              <Btn onClick={handleVerifyRecovery} variant="primary" style={{ width: "100%" }}>
                Verify & Set New PIN
              </Btn>
            </>
          )}

          {(recoveryFailed || !savedQuestion) && (
            <div style={{
              background: C.dangerGlow, border: "1px solid rgba(220,38,38,0.22)",
              borderRadius: 8, padding: 12, display: "flex", flexDirection: "column", gap: 10,
            }}>
              <div style={{ fontSize: 12.5, color: C.danger, fontWeight: 600, lineHeight: 1.45 }}>
                {recoveryFailed
                  ? "Incorrect answer. You cannot log in without the right answer."
                  : "Cannot verify ownership without a saved security question."}
              </div>
              <div style={{ fontSize: 12, color: C.textSub, lineHeight: 1.5 }}>
                Create a new account (wipes local data) or contact the developers if you believe this is a mistake.
              </div>

              <Btn
                onClick={handleCreateNewAccount}
                variant="danger"
                style={{ width: "100%" }}
              >
                {confirmNewAcc ? "Tap again to erase & create new account" : "Create New Account"}
              </Btn>

              <a
                href={`mailto:${DEV_EMAIL}?subject=${encodeURIComponent("DealDraft PIN Recovery Assistance")}&body=${encodeURIComponent("Hi DealDraft team,\n\nI need help with PIN recovery on DealDraft.\n")}`}
                style={{
                  display: "block", textAlign: "center", padding: "9px 14px",
                  borderRadius: 8, border: `1px solid ${C.surfaceBorder}`,
                  background: C.surface, color: C.text, fontSize: 12.5,
                  fontWeight: 600, textDecoration: "none", fontFamily: ff,
                }}
              >
                Email Developers ({DEV_EMAIL})
              </a>
            </div>
          )}

          <button
            type="button"
            onClick={() => { setView("pin"); setRecFailed(false); setConfirmNew(false); }}
            style={{
              marginTop: 2, background: "transparent", border: "none",
              color: C.textMuted, fontSize: 12.5, cursor: "pointer", fontFamily: ff,
            }}
          >
            ← Back to PIN
          </button>
        </div>
      </FullPageWrapper>
    );
  }

  return (
    <FullPageWrapper>
      <LogoBadge />

      <div style={{ fontSize: 21, fontWeight: 700, color: C.text, textAlign: "center", marginBottom: 6, letterSpacing: -0.4 }}>
        Welcome back
      </div>
      <div style={{ fontSize: 13, color: C.textMuted, textAlign: "center", marginBottom: 4 }}>
        Enter your PIN to unlock DealDraft
      </div>

      <PINDots length={4} filled={input.length} shake={shake} />
      {displayError && (
        <div style={{
          fontSize: 12, color: C.danger, marginBottom: 14, textAlign: "center",
          background: C.dangerGlow, padding: "6px 14px", borderRadius: 6,
          border: `1px solid rgba(220,38,38,0.2)`,
        }}>{displayError}</div>
      )}

      <PINPad onPress={handlePress} disabled={locked} />

      <button type="button" onClick={() => setView("recovery")} style={{
        marginTop: 20,
        background: locked ? C.surface : "transparent",
        border: locked ? `1px solid rgba(220,38,38,0.3)` : "none",
        color: locked ? C.danger : C.textMuted,
        fontSize: 12.5, fontWeight: locked ? 600 : 500,
        cursor: "pointer", fontFamily: ff,
        padding: locked ? "8px 18px" : "4px 8px",
        borderRadius: 7,
        textDecoration: locked ? "none" : "underline",
        textDecorationColor: C.surfaceBorderHover,
      }}>
        Reset PIN
      </button>
    </FullPageWrapper>
  );
}
