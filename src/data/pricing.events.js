// ─── EVENTS, PHOTOGRAPHY & HOSPITALITY PRICING ────────────────────────────────

export const SERVICES = {
  eventPlanning: {
    label: "Event Planning",
    icon: "🎉",
    base: {
      intimate:  { label: "Intimate / Party Event",  price: 25000,  desc: "Up to 50 guests, single-day coordination" },
      corporate: { label: "Corporate / Conference",  price: 75000,  desc: "Stage, AV, schedule & vendor coordination" },
      wedding:   { label: "Wedding / Multi-Day",     price: 180000, desc: "End-to-end multi-day event management" },
    },
    addons: {
      decor:        { label: "Stage & Floral Decor",        price: 35000, icon: "💐" },
      soundDj:      { label: "Sound System & DJ",           price: 18000, icon: "🎵" },
      lighting:     { label: "Ambient & Stage Lighting",    price: 15000, icon: "💡" },
      emcee:        { label: "Emcee / Event Host",          price: 12000, icon: "🎤" },
      rsvpCoord:    { label: "Guest RSVP & Check-in Desk",  price: 10000, icon: "📋" },
      hospitality:  { label: "Guest Transfers & Logistics", price: 20000, icon: "🚐" },
    },
    revisions: {
      "1": { label: "1 Layout / Plan Revision", price: 0 },
      "2": { label: "2 Layout / Plan Revisions", price: 8000 },
      "3": { label: "3 Layout / Plan Revisions", price: 15000 },
    },
  },

  photography: {
    label: "Photography & Film",
    icon: "📸",
    base: {
      halfDay:  { label: "Half-Day Shoot (4 hrs)",   price: 15000, desc: "Single photographer, edited stills" },
      fullDay:  { label: "Full-Day Coverage (8 hrs)",price: 35000, desc: "Photo + highlight video coverage" },
      multiDay: { label: "Multi-Day / Wedding Film", price: 95000, desc: "Candid photo + cinematic film crew" },
    },
    addons: {
      drone:       { label: "Drone / Aerial Coverage",     price: 12000, icon: "🚁" },
      sameDayEdit: { label: "Same-Day Highlight Reel",     price: 10000, icon: "🎬" },
      extraShooter:{ label: "Additional Candid Shooter",   price: 15000, icon: "📷" },
      album:       { label: "Printed Fine-Art Album",      price: 14000, icon: "📘" },
      preEvent:    { label: "Pre-Event / Couple Shoot",    price: 18000, icon: "✨" },
      rawBackup:   { label: "Full RAW Archive Delivery",   price: 5000,  icon: "💾" },
    },
    revisions: {
      "1": { label: "1 Edit Revision Round", price: 0 },
      "2": { label: "2 Edit Revision Rounds", price: 5000 },
    },
  },

  catering: {
    label: "Catering & Hospitality",
    icon: "🍽️",
    base: {
      small:  { label: "Small Gathering (up to 50)",  price: 35000,  desc: "Curated menu, buffet setup" },
      medium: { label: "Medium Event (50–150)",       price: 90000,  desc: "Multi-course menu + service team" },
      large:  { label: "Grand Event (150–400)",       price: 220000, desc: "Full banquet spread + staff" },
    },
    addons: {
      liveCounters: { label: "Live Food Counters (×2)",    price: 20000, icon: "🔥" },
      mocktails:    { label: "Welcome Drinks & Mocktails", price: 12000, icon: "🍹" },
      serviceStaff: { label: "Uniformed Waitstaff & Crockery", price: 15000, icon: "🥂" },
      dessertBar:   { label: "Custom Dessert Station",     price: 14000, icon: "🍰" },
    },
    revisions: {
      "1": { label: "1 Menu Tasting & Change", price: 0 },
      "2": { label: "2 Menu Revisions", price: 4000 },
    },
  },
};

export const TIMELINE = {
  standard: { label: "Standard Booking", duration: "14+ days notice", multiplier: 1.0,  desc: "Regular rates" },
  peak:     { label: "Peak Season",      duration: "Weekend / Peak", multiplier: 1.15, desc: "+15% peak date" },
  lastMin:  { label: "Last-Minute",      duration: "Under 7 days",   multiplier: 1.35, desc: "+35% rush setup" },
};

export const TIERS = {
  basic:    { label: "Essential",  multiplier: 0.8,  desc: "Core coverage & setup",    color: "#64748b" },
  standard: { label: "Signature",  multiplier: 1.0,  desc: "Selected full package",    color: "#18181B" },
  premium:  { label: "Grand",      multiplier: 1.4,  desc: "Extended crew & priority", color: "#f59e0b" },
};

export const USD_RATE = 92;
