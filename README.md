# DealDraft

**Fast, zero-signup quotation tool for Indian freelancers, agencies, consultants, contractors, and product sellers.**

Generate GST-ready project quotes with offline UPI QR codes, export polished PDFs, share via WhatsApp or email, and send clients a portal link to accept or decline — all without a backend.

---

## Features

### Quote Builder (9-Step Flow)
- Clean 9-step quote builder (Profile → Client → Project → Pricing → Payment → Milestones → Notes & Validity → Terms → Preview & Export)
- Collapsible side navigation menu (`Setup`, `Build`, `Export`, `Tools`)
- Mixed pricing modes — fixed price, hourly consulting (`rate × hours`), quantity-based, and custom line items on the same quote
- Service add-ons, revision rounds, timeline multipliers
- Discount slider (0–50% UI, clamped up to 90%) and GST (18%) support
- INR (`₹`) and USD (`$`) currency switcher (base rates stored in INR, converted at `$1 = ₹92`)
- Live Estimate rail on desktop and sticky summary bar on mobile

### Client, Profile & Project Info
- Provider profile with logo upload (PNG/JPG/WebP, max 5MB) and GSTIN
- Client name, company, email, phone, and optional **Client GSTIN**
- Project name, description, category, start/end dates
- Scope included / excluded / deliverables and target platform/delivery format

### Payment Terms & Offline UPI QR
- Advance % slider with live amount preview
- Payment method selection (UPI, bank transfer, PayPal, Stripe, cash, cheque)
- **Offline UPI QR code** — automatically generated (zero external network calls) when a valid UPI ID is entered in payment details
- Late payment charge % and grace period

### Milestones, Notes & Validity
- Milestone rows with name, due date, amount, and an **Auto Split** helper
- Custom `DD-` Quote ID / reference number and configurable validity period (7–90 days)
- Client-facing **Cover Note** (shown on PDF & Client Portal) plus private **Internal Notes** (never exported to client)

### Terms & Conditions
- Pre-written industry-specific contract templates auto-filled from your profile and quote data
- Fully editable per client with **Reset to default**
- Template-only disclaimer (not legal advice) and optional client approval / signature block on PDF

### PDF Export & Client Portal
- Print-ready PDF with branding, logo, GSTINs, scope, itemized pricing, tier comparison, milestones, UPI QR, T&C, and signature lines
- One-click shareable **Client Portal Link** (read-only quote view with Accept / Decline + optional note, encoded in URL hash)
- Pre-filled WhatsApp message, `mailto:` email, and plain-text clipboard copy

### Preferences, Templates, History & Backup
- **Preferences & PIN:** Default currency, GST, advance %, validity days, and PIN management
- **Templates & History:** Up to 15 templates and 20 quote history entries in browser `localStorage`
- **Backup & Data:** Export and restore your workspace (profile, preferences, templates, history) as a sanitized `.json` file

### Mode System
Pick your workspace profile — services, pricing, and contract terms adapt to your industry:
- 🧑‍💻 Freelancer (web dev, design, content, mobile, UI/UX)
- 🏢 Agency / Studio (web projects, brand campaigns, retainers, digital marketing)
- 👔 Consultant (hourly consulting, coaching, project consulting, fractional CXO)
- 🏗 Contractor (construction, interior design, civil work)
- 🛒 Product Seller (digital products, physical goods, wholesale)
- 🎉 Events & Photography (event planning, photo & film, catering)
- ✏️ Custom (4-step questionnaire to configure your own sections, role, and pricing style)

### Security
- 4-digit PIN lock hashed with SHA-256 (Web Crypto API), 5-attempt limit with 30s lockout
- SHA-256 hashed **Security Question** recovery flow requiring a new PIN before re-entry (wrong answers offer new account reset or developer contact)
- XSS protection — all user input sanitized before PDF HTML generation
- SVG logos blocked on upload and backup restore — only PNG, JPG, WebP accepted
- `localStorage` bomb prevention — logo stripped from history, templates, and portal URLs; private internal notes stripped from exports
- Zero API keys, zero tracking, zero external network calls

---

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 (Create React App) |
| Styling | Inline CSS-in-JS + responsive CSS (no external UI library) |
| PDF | Browser Print API (`window.open` + `window.print`) |
| UPI QR | Offline pure-JS ISO/IEC 18004 SVG generator (`src/utils/qr.js`) |
| PIN & Recovery | Web Crypto API (SHA-256) |
| Storage | `localStorage` (per-device, per-browser) + JSON backup |
| Sharing | WhatsApp URL API, `mailto:`, Clipboard API |
| Portal encoding | `btoa` / `atob` + JSON URL hash |

---

## Pricing Formula

```
Base Price (× hours when Hourly Consulting is selected)
+ Pages Cost (website only)
+ Add-on Features
+ Revision Cost
+ Line Items (hourly / quantity / fixed / custom)
× Timeline Multiplier
− Discount (%)
+ GST (18%)
= Total

Advance = Total × advancePct%
Remaining = Total − Advance
```

---

## Known Limitations

- PDF export requires browser popup permission
- No backend means no cross-device sync (use **Backup & Data** JSON export to transfer)
- Client portal response is recorded locally in the client's browser
- USD exchange rate hardcoded at ₹92

---

## License

MIT — free to use, modify and distribute.

---

Built with React. No external UI libraries. No backend required.
