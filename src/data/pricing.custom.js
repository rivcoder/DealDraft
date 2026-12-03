// ─── CUSTOM / LINE-ITEM-ONLY PRICING ─────────────────────────────────────────

export const SERVICES = {
  custom: {
    label: "Custom Quote",
    icon: "✏️",
    base: {
      custom: { label: "Custom Line Items", price: 0, desc: "Built from your own line items" },
    },
    addons: {},
  },
};

export const TIMELINE = {
  standard: { label: "Standard", duration: "Standard timeline", multiplier: 1, desc: "Regular schedule" },
  urgent:   { label: "Priority", duration: "Rush delivery", multiplier: 1.25, desc: "+25% priority fee" },
  flexible: { label: "Flexible", duration: "Flexible schedule", multiplier: 0.95, desc: "5% flexible discount" },
};

export const TIERS = {
  basic:    { label: "Basic",    multiplier: 0.85, desc: "Core scope",            color: "#64748b" },
  standard: { label: "Standard", multiplier: 1.0,  desc: "Selected quote",        color: "#18181B" },
  premium:  { label: "Premium",  multiplier: 1.35, desc: "Priority & extras",     color: "#f59e0b" },
};

export const USD_RATE = 92;
