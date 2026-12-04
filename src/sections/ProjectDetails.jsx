import { SectionTitle, TextInput, TextArea, SelectInput, CheckboxGroup, Card, CardTitle } from "../components/UI";
import { MODE_NAV_LABELS } from "../data/pricingLoader";

const MODE_CATEGORIES = {
  freelancer: [
    { value: "", label: "Select a category..." },
    { value: "website", label: "Website Development" },
    { value: "mobileApp", label: "Mobile App Development" },
    { value: "uiux", label: "UI/UX Design" },
    { value: "ecommerce", label: "E-commerce Store" },
    { value: "branding", label: "Logo & Branding" },
    { value: "backend", label: "Backend / API Development" },
    { value: "seo", label: "SEO & Digital Marketing" },
    { value: "other", label: "Other" },
  ],
  agency: [
    { value: "", label: "Select a category..." },
    { value: "webProject", label: "Corporate Web Project" },
    { value: "brandCampaign", label: "Brand Refresh & Campaign" },
    { value: "retainer", label: "Monthly Retainer" },
    { value: "digitalMarketing", label: "Digital Marketing & PPC" },
    { value: "other", label: "Other Agency Work" },
  ],
  business: [
    { value: "", label: "Select a category..." },
    { value: "consulting", label: "Business Strategy & Advisory" },
    { value: "coaching", label: "Executive & Team Coaching" },
    { value: "projectConsulting", label: "Business Audit & Transformation" },
    { value: "retainer", label: "Fractional CXO / Monthly Retainer" },
    { value: "other", label: "Other Consulting Work" },
  ],
  contractor: [
    { value: "", label: "Select a category..." },
    { value: "construction", label: "Residential / Commercial Construction" },
    { value: "interior", label: "Interior Design & Fit-out" },
    { value: "civilWork", label: "Civil Infrastructure & Waterproofing" },
    { value: "renovation", label: "Home / Office Renovation" },
    { value: "other", label: "Other Trade & Contracting Work" },
  ],
  product: [
    { value: "", label: "Select a category..." },
    { value: "digitalProducts", label: "Software & Digital Products" },
    { value: "physicalGoods", label: "Physical Product Batch Order" },
    { value: "wholesale", label: "Wholesale & B2B Supply Contract" },
    { value: "other", label: "Other Product Sales" },
  ],
  events: [
    { value: "", label: "Select a category..." },
    { value: "wedding", label: "Wedding & Celebrations" },
    { value: "corporateEvent", label: "Corporate Event / Conference" },
    { value: "photography", label: "Photography & Videography" },
    { value: "catering", label: "Catering & Hospitality" },
    { value: "party", label: "Private Party / Reception" },
    { value: "other", label: "Other Event Services" },
  ],
  custom: [
    { value: "", label: "Select a category..." },
    { value: "custom", label: "Custom Project" },
    { value: "services", label: "Professional Services" },
    { value: "other", label: "Other" },
  ],
};

const MODE_PLATFORMS = {
  freelancer: [
    { value: "web", label: "Web", icon: "🌐" },
    { value: "mobile", label: "Mobile", icon: "📱" },
    { value: "desktop", label: "Desktop", icon: "🖥️" },
    { value: "tablet", label: "Tablet", icon: "📱" },
  ],
  agency: [
    { value: "web", label: "Web", icon: "🌐" },
    { value: "mobile", label: "Mobile", icon: "📱" },
    { value: "social", label: "Social Media", icon: "📣" },
    { value: "print", label: "Print & Media", icon: "🖨️" },
  ],
  business: [
    { value: "inPerson", label: "In-Person", icon: "🤝" },
    { value: "remote", label: "Remote / Online", icon: "💻" },
    { value: "report", label: "Written Report", icon: "📄" },
    { value: "workshop", label: "On-Site Workshop", icon: "🏢" },
  ],
  contractor: [
    { value: "onSite", label: "On-Site Execution", icon: "🏗️" },
    { value: "residential", label: "Residential Site", icon: "🏠" },
    { value: "commercial", label: "Commercial Facility", icon: "🏢" },
    { value: "outdoor", label: "Civil / Outdoor", icon: "🚧" },
  ],
  product: [
    { value: "shipping", label: "Courier / Shipping", icon: "🚚" },
    { value: "digital", label: "Digital Download", icon: "💻" },
    { value: "wholesale", label: "Wholesale Freight", icon: "📦" },
    { value: "store", label: "Retail Pickup", icon: "🏪" },
  ],
  events: [
    { value: "indoor", label: "Indoor Venue / Banquet", icon: "🏛️" },
    { value: "outdoor", label: "Outdoor Lawn / Resort", icon: "🌿" },
    { value: "destination", label: "Destination Event", icon: "✈️" },
    { value: "studio", label: "Studio Shoot", icon: "📸" },
  ],
  custom: [
    { value: "online", label: "Online", icon: "🌐" },
    { value: "inPerson", label: "In-Person", icon: "🤝" },
    { value: "delivery", label: "Direct Delivery", icon: "📦" },
  ],
};

const MODE_PLACEHOLDERS = {
  freelancer: {
    projectName: "e.g. Rahul Enterprises Website",
    projectDescription: "Describe the project in a few lines — what it is, who it's for, what problem it solves...",
    scopeIncluded: "List what's included, one per line:\n- Homepage with hero section\n- Contact form\n- Mobile responsive design",
    scopeExcluded: "List what's NOT included:\n- Backend API development\n- Copywriting & content writing\n- SEO setup",
    deliverables: "What the client will receive:\n- Figma source design files\n- Live deployed website\n- 30-day post-launch support",
    includedLabel: "✅ Scope & Features Included",
    excludedLabel: "❌ Explicitly Excluded",
    deliverablesLabel: "📦 Key Deliverables",
  },
  business: {
    projectName: "e.g. Executive Strategy & Operations Audit",
    projectDescription: "Describe the consulting engagement — objectives, key business challenges, and scope...",
    scopeIncluded: "List what's included, one per line:\n- Initial stakeholder discovery interviews\n- Operational process audit & bottleneck analysis\n- Executive presentation & action plan",
    scopeExcluded: "List what's NOT included:\n- Direct software development or coding\n- Hardware procurement & installation\n- Legal regulatory filings",
    deliverables: "What the client will receive:\n- Operations Audit Report (PDF)\n- 90-day Strategic Action Plan\n- Executive Summary Presentation Deck",
    includedLabel: "✅ Included Services & Scope",
    excludedLabel: "❌ Explicitly Excluded",
    deliverablesLabel: "📦 Reports & Deliverables",
  },
  contractor: {
    projectName: "e.g. Office Suite Electrical & HVAC Renovation",
    projectDescription: "Describe the construction / trade job — site details, work requirements, and specifications...",
    scopeIncluded: "List what's included, one per line:\n- Site inspection & blueprint review\n- Supply & installation of wiring & fixtures\n- Final safety testing & municipal inspection",
    scopeExcluded: "List what's NOT included:\n- Unforeseen structural wall alterations\n- Post-wiring wall painting & drywall patching\n- Client-side permit fee delays",
    deliverables: "What the client will receive:\n- Completed electrical & HVAC installation\n- Municipal compliance certificate\n- 1-year workmanship warranty certificate",
    includedLabel: "✅ Included Work & Tasks",
    excludedLabel: "❌ Explicitly Excluded",
    deliverablesLabel: "📦 Handover & Certificates",
  },
  product: {
    projectName: "e.g. Custom Corporate Gift Hampers - Batch #500",
    projectDescription: "Describe the order — product specifications, batch volume, packaging, and shipping requirements...",
    scopeIncluded: "List what's included, one per line:\n- Custom branded product manufacturing (500 units)\n- Premium eco-friendly gift packaging\n- Single warehouse batch dispatch",
    scopeExcluded: "List what's NOT included:\n- Multi-address individual doorstep delivery\n- Customs clearance duties / import taxes\n- Warehouse storage beyond 14 days",
    deliverables: "What the client will receive:\n- 500 units packaged branded product\n- Quality assurance inspection certificate\n- Batch shipment tracking manifest",
    includedLabel: "✅ Product Batch & Specifications",
    excludedLabel: "❌ Explicitly Excluded",
    deliverablesLabel: "📦 Physical Deliverables & Shipments",
  },
  agency: {
    projectName: "e.g. Q4 Omni-Channel Brand & Campaign Launch",
    projectDescription: "Describe the agency scope — target channels, campaign objectives, deliverables, and timeline...",
    scopeIncluded: "List what's included, one per line:\n- Campaign strategy & creative ad assets\n- Paid ad management across Meta & Google\n- Weekly performance analytics & optimization",
    scopeExcluded: "List what's NOT included:\n- Ad spend budget (paid directly to platforms)\n- Celebrity endorsement licensing fees\n- On-location video production shoot costs",
    deliverables: "What the client will receive:\n- Master Campaign Strategy Brief\n- High-res ad creative suite & video edits\n- Monthly Campaign Performance & ROI Report",
    includedLabel: "✅ Campaign Scope & Services",
    excludedLabel: "❌ Explicitly Excluded",
    deliverablesLabel: "📦 Campaign Assets & Reports",
  },
  events: {
    projectName: "e.g. Sharma Wedding & Reception — 250 Guests",
    projectDescription: "Describe the event — venue city, guest count, event dates, schedule, and special requirements...",
    scopeIncluded: "List what's included, one per line:\n- Full-day photography & highlight film crew\n- Stage decor, lighting & sound setup\n- On-site coordination team (8 hours)",
    scopeExcluded: "List what's NOT included:\n- Venue rental & municipal sound permits\n- Outstation travel & crew accommodation\n- Overtime beyond scheduled event hours",
    deliverables: "What the client will receive:\n- 400+ edited high-res photos within 14 days\n- 4-minute highlight reel & full ceremony edit\n- On-site stage & decor execution as per moodboard",
    includedLabel: "✅ Included Coverage & Setup",
    excludedLabel: "❌ Explicitly Excluded",
    deliverablesLabel: "📦 Event Deliverables",
  },
  custom: {
    projectName: "e.g. Custom Client Engagement",
    projectDescription: "Describe the project scope and key objectives...",
    scopeIncluded: "List what's included, one per line:\n- Requirement analysis\n- Core service execution\n- Final review",
    scopeExcluded: "List what's NOT included:\n- Out-of-scope requests\n- Unspecified third-party tools",
    deliverables: "What the client will receive:\n- Final project work\n- Documentation",
    includedLabel: "✅ Included Scope",
    excludedLabel: "❌ Explicitly Excluded",
    deliverablesLabel: "📦 Deliverables",
  }
};
MODE_PLACEHOLDERS.consultant = MODE_PLACEHOLDERS.business;

export default function ProjectDetails({ answers, setAnswers }) {
  const set = (k, v) => setAnswers(a => ({ ...a, [k]: v }));
  const mode = answers.mode || "freelancer";
  const categories = MODE_CATEGORIES[mode] || MODE_CATEGORIES.freelancer;
  const platformOptions = MODE_PLATFORMS[mode] || MODE_PLATFORMS.freelancer;

  const navInfo = MODE_NAV_LABELS[mode] || MODE_NAV_LABELS.freelancer;
  const ph = MODE_PLACEHOLDERS[mode] || MODE_PLACEHOLDERS.freelancer;

  return (
    <div>
      <SectionTitle sub={navInfo.projectSub}>{navInfo.project}</SectionTitle>

      {/* Basic Info */}
      <Card style={{ marginBottom: 14 }}>
        <CardTitle>Basic Info</CardTitle>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <TextInput
            label="Project Name" value={answers.projectName || ""}
            onChange={v => set("projectName", v)} placeholder={ph.projectName}
          />
          <SelectInput
            label="Project Category" value={answers.projectCategory || ""}
            onChange={v => set("projectCategory", v)} options={categories}
          />
          <TextArea
            label="Project Description" value={answers.projectDescription || ""}
            onChange={v => set("projectDescription", v)}
            placeholder={ph.projectDescription}
            rows={4}
          />
        </div>
      </Card>

      {/* Dates */}
      <Card style={{ marginBottom: 14 }}>
        <CardTitle>Timeline</CardTitle>
        <div className="grid-2-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <TextInput
            label="Start Date" value={answers.startDate || ""}
            onChange={v => set("startDate", v)} type="date"
          />
          <TextInput
            label="Estimated Completion" value={answers.endDate || ""}
            onChange={v => set("endDate", v)} type="date"
          />
        </div>
      </Card>

      {/* Platform / Medium */}
      <Card style={{ marginBottom: 14 }}>
        <CardTitle>
          {mode === "business" || mode === "consultant" ? "Delivery Format" : mode === "contractor" ? "Execution Location" : mode === "product" ? "Delivery / Distribution Channel" : mode === "events" ? "Venue / Event Setting" : "Target Platform"}
        </CardTitle>
        <CheckboxGroup
          options={platformOptions}
          selected={answers.platforms || []}
          onChange={v => set("platforms", v)}
        />
      </Card>

      {/* Scope */}
      <Card style={{ marginBottom: 14 }}>
        <CardTitle>Scope of Work</CardTitle>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <TextArea
            label={ph.includedLabel} value={answers.scopeIncluded || ""}
            onChange={v => set("scopeIncluded", v)}
            placeholder={ph.scopeIncluded}
            rows={5}
            hint="Be specific — prevents scope creep disputes"
          />
          <TextArea
            label={ph.excludedLabel} value={answers.scopeExcluded || ""}
            onChange={v => set("scopeExcluded", v)}
            placeholder={ph.scopeExcluded}
            rows={4}
            hint="This protects you legally"
          />
          <TextArea
            label={ph.deliverablesLabel} value={answers.deliverables || ""}
            onChange={v => set("deliverables", v)}
            placeholder={ph.deliverables}
            rows={4}
          />
        </div>
      </Card>
    </div>
  );
}