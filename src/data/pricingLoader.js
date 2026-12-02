// ─── PRICING LOADER ───────────────────────────────────────────────────────────
// Returns the correct pricing data based on the selected mode

import * as freelancer from "./pricing";
import * as agency from "./pricing.agency";
import * as business from "./pricing.business";
import * as contractor from "./pricing.contractor";
import * as product from "./pricing.product";

const PRICING_MAP = {
  freelancer,
  agency,
  business,
  consultant: business, // alias
  contractor,
  product,
  custom: freelancer,   // custom starts from freelancer base
};

export function getPricingForMode(mode) {
  return PRICING_MAP[mode] || freelancer;
}

export function getDefaultServiceForMode(mode) {
  const pricing = getPricingForMode(mode);
  if (pricing && pricing.SERVICES) {
    const keys = Object.keys(pricing.SERVICES);
    if (keys.length > 0) return keys[0];
  }
  return "website";
}

export function findModeForService(serviceName) {
  if (!serviceName) return null;
  const modes = ["freelancer", "agency", "business", "contractor", "product"];
  for (const m of modes) {
    const pricing = PRICING_MAP[m];
    if (pricing && pricing.SERVICES && pricing.SERVICES[serviceName]) {
      return m;
    }
  }
  return null;
}

export const MODE_LABELS = {
  freelancer: "Freelancer",
  agency: "Agency / Studio",
  business: "Consultant / Business",
  contractor: "Contractor / Trade",
  product: "Product Seller",
  custom: "Custom",
};

export const MODE_COLORS = {
  freelancer: "#EE657A",
  agency: "#f59e0b",
  business: "#10b981",
  contractor: "#f87171",
  product: "#38bdf8",
  custom: "#F47185",
};

export const MODE_ICONS = {
  freelancer: "🧑‍💻",
  agency: "🏢",
  business: "👔",
  contractor: "🏗",
  product: "🛒",
  custom: "✏️",
};

export const MODE_NAV_LABELS = {
  freelancer: {
    profile: "My Profile",
    client: "Client Info",
    project: "Project Details",
    pricing: "Services & Scope",
    payment: "Payment Terms",
    milestones: "Milestones",
    terms: "Terms & Conditions",
    preview: "Preview & Export",
    templates: "Templates",
    history: "Quote History",
    projectSub: "What exactly are you building?",
    pricingSub: "Base service + custom line items + discounts",
    paymentSub: "How and when you get paid",
    milestonesSub: "Break the project into paid milestones",
    termsSub: "Edit per client — auto-filled from your quote data",
  },
  business: {
    profile: "Consultant Profile",
    client: "Client & Company",
    project: "Engagement Scope",
    pricing: "Consulting Fees",
    payment: "Retainer & Payment",
    milestones: "Deliverable Phases",
    terms: "Service Agreement",
    preview: "Preview & Export",
    templates: "Templates",
    history: "Quote History",
    projectSub: "Define consulting objectives, scope, and target outcomes",
    pricingSub: "Consulting rates, engagement packages, and strategy add-ons",
    paymentSub: "Retainer terms, billing schedule, and deposit details",
    milestonesSub: "Key advisory milestones, review gates, and reporting phases",
    termsSub: "Professional liability, IP transfer, and confidentiality terms",
  },
  contractor: {
    profile: "Business Profile",
    client: "Customer & Site Info",
    project: "Work & Site Scope",
    pricing: "Materials & Labor",
    payment: "Payment Schedule",
    milestones: "Work Stages",
    terms: "Contract Terms",
    preview: "Preview & Export",
    templates: "Templates",
    history: "Quote History",
    projectSub: "Specify site location, permits, and scope of work",
    pricingSub: "Base trade service, material costs, and labor line items",
    paymentSub: "Draw schedule, stage payments, and progress billing",
    milestonesSub: "Site prep, rough-in, installation, and final completion",
    termsSub: "Workmanship warranty, permits, change orders, and site access",
  },
  product: {
    profile: "Store / Seller Profile",
    client: "Buyer Details",
    project: "Order Details",
    pricing: "Catalog & Pricing",
    payment: "Billing & Delivery Terms",
    milestones: "Fulfillment Batches",
    terms: "Sales & Return Policy",
    preview: "Preview & Export",
    templates: "Templates",
    history: "Order History",
    projectSub: "Specify product batch size, custom packaging, and specs",
    pricingSub: "Base product pricing, volume discounts, and custom add-ons",
    paymentSub: "Payment terms, advance payment, and shipping terms",
    milestonesSub: "Production, QC, packaging, and dispatch stages",
    termsSub: "Warranty, returns, freight risk, and inspection terms",
  },
  agency: {
    profile: "Agency Profile",
    client: "Client Account",
    project: "SOW & Campaign",
    pricing: "Rate Card & Packages",
    payment: "Billing & Milestones",
    milestones: "Project Phases",
    terms: "Master Services Agreement",
    preview: "Preview & Export",
    templates: "Templates",
    history: "Quote History",
    projectSub: "Outline scope of work, target media, and campaign goals",
    pricingSub: "Package pricing, retainer tiers, and specialized add-ons",
    paymentSub: "Invoicing schedules, advance deposit, and late fee policies",
    milestonesSub: "Sprint milestones, campaign launches, and sign-offs",
    termsSub: "MSA terms, IP ownership, confidentiality, and cancellation",
  },
  custom: {
    profile: "My Profile",
    client: "Client Info",
    project: "Custom Scope",
    pricing: "Custom Pricing",
    payment: "Payment Terms",
    milestones: "Milestones",
    terms: "Terms & Conditions",
    preview: "Preview & Export",
    templates: "Templates",
    history: "Quote History",
    projectSub: "Define custom project requirements",
    pricingSub: "Custom pricing items and discounts",
    paymentSub: "Payment schedule and conditions",
    milestonesSub: "Custom delivery milestones",
    termsSub: "Custom terms and conditions",
  }
};

MODE_NAV_LABELS.consultant = MODE_NAV_LABELS.business;

export function getNavForMode(mode) {
  const labels = MODE_NAV_LABELS[mode] || MODE_NAV_LABELS.freelancer;
  return [
    { id: "profile",     label: labels.profile,       icon: "◈", group: "setup"  },
    { id: "preferences", label: "Preferences & PIN",  icon: "⚙", group: "setup"  },
    { id: "client",      label: labels.client,        icon: "⊕", group: "quote"  },
    { id: "project",     label: labels.project,       icon: "⊞", group: "quote"  },
    { id: "pricing",     label: labels.pricing,       icon: "◇", group: "quote"  },
    { id: "payment",     label: labels.payment,       icon: "⊟", group: "quote"  },
    { id: "milestones",  label: labels.milestones,    icon: "◎", group: "quote"  },
    { id: "notes",       label: "Notes & Validity",   icon: "¶", group: "quote"  },
    { id: "terms",       label: labels.terms,         icon: "≡", group: "quote"  },
    { id: "preview",     label: labels.preview,       icon: "↗", group: "export" },
    { id: "templates",   label: labels.templates,     icon: "⊟", group: "tools"  },
    { id: "history",     label: labels.history,       icon: "⊙", group: "tools"  },
    { id: "backup",      label: "Backup & Data",      icon: "⇄", group: "tools"  },
  ];
}
