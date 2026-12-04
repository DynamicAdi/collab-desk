export interface IgCapability {
  id: string;
  label: string;
  headline: string;
  metric: string;
  detail: string;
  trigger: string;
  response: string;
}

export interface DeliverableItem {
  id: string;
  brand: string;
  title: string;
  format: string;
  due: string;
  stage: "briefed" | "filming" | "review" | "live";
}

export interface InvoiceItem {
  id: string;
  number: string;
  brand: string;
  campaign: string;
  amount: number;
  status: "paid" | "pending" | "scheduled";
  date: string;
}

export interface ViralShowcaseItem {
  id: string;
  title: string;
  platform: "Reels" | "Shorts" | "TikTok";
  views: string;
  saves: string;
  brand: string;
  ratio: string;
}

export const IG_CAPABILITIES: IgCapability[] = [
  {
    id: "schedule",
    label: "Schedule Posting",
    headline: "Publish Reels, Carousels & Stories while you shoot the next one.",
    metric: "30 Days Queued",
    detail: "Visual grid cadence, peak-hour slots, and first-comment scheduling built for creators.",
    trigger: "Tue · 18:30 Peak Slot",
    response: "Reel + Cover + First Comment auto-published to @maya.studio",
  },
  {
    id: "autodm",
    label: "Auto DM Replies",
    headline: "Turn every keyword comment or story reply into an instant DM link.",
    metric: "0.4s Response",
    detail: "Deliver discount codes, preset drops, and affiliate links automatically with natural tone.",
    trigger: 'Comment contains "LINK"',
    response: 'DM sent: "Here is the exact kit + 20% off code MAYA20."',
  },
  {
    id: "comments",
    label: "Auto Comment Replies",
    headline: "Keep comment momentum warm in the first golden hour after posting.",
    metric: "4.2x Velocity",
    detail: "Rotate authentic creator replies on high-intent questions so your Reel keeps climbing.",
    trigger: 'Comment asks "Which lens?"',
    response: 'Public reply: "Sent the full gear breakdown straight to your DMs."',
  },
  {
    id: "connect",
    label: "Instagram Connection",
    headline: "Official one-tap Meta connection with zero password sharing.",
    metric: "Multi-Account",
    detail: "Link main, personal, and podcast creator handles in one clean switchable desk.",
    trigger: "OAuth Verified Sync",
    response: "Insights, DM inbox, comment webhooks & scheduler active",
  },
];

export const BUSINESS_PILLARS = [
  {
    index: "01",
    tag: "COLLABORATIONS",
    title: "Every deal from inbound pitch to final usage rights.",
    summary: "Track retainers, gifted seeding, exclusivity windows, and whitelisting terms without touching a spreadsheet.",
    highlight: "18 Active Deals",
  },
  {
    index: "02",
    tag: "BRANDS DIRECTORY",
    title: "Remember every contact, rate card, and past renewal.",
    summary: "Keep agency reps, creative directors, approved rates, and brand guidelines attached to every partner profile.",
    highlight: "64 Brand Contacts",
  },
  {
    index: "03",
    tag: "DELIVERABLE CLARITY",
    title: "Deadlines, drafts, and revision notes in one clear lane.",
    summary: "Link scripts, rough cuts, and live URLs directly to each deliverable so nothing slips past launch day.",
    highlight: "100% On-Time",
  },
];

export const INITIAL_DELIVERABLES: DeliverableItem[] = [
  { id: "d1", brand: "AURA LABS", title: "30s Morning Ritual Reel", format: "IG Reel", due: "Dec 06", stage: "briefed" },
  { id: "d2", brand: "MONOLITH", title: "Studio Desk Sound Test", format: "Reel + 3 Stories", due: "Dec 08", stage: "filming" },
  { id: "d3", brand: "SOLSTICE", title: "Winter Pace Campaign Cut", format: "YT Short", due: "Dec 09", stage: "review" },
  { id: "d4", brand: "VERVE SKIN", title: "Holiday Drop Carousel", format: "IG Carousel", due: "Dec 04", stage: "live" },
];

export const INVOICES_LIST: InvoiceItem[] = [
  { id: "i1", number: "INV-2041", brand: "MONOLITH AUDIO", campaign: "Q4 Studio Series", amount: 14500, status: "paid", date: "Paid Dec 01" },
  { id: "i2", number: "INV-2042", brand: "AURA LABS", campaign: "Winter Ritual Launch", amount: 11200, status: "pending", date: "Due in 4 days" },
  { id: "i3", number: "INV-2043", brand: "SOLSTICE RUN", campaign: "Marathon Film Cut", amount: 9800, status: "paid", date: "Paid Nov 24" },
  { id: "i4", number: "INV-2044", brand: "ATELIER NORD", campaign: "Creator Capsule", amount: 13400, status: "scheduled", date: "Auto-sends Dec 10" },
];

export const VIRAL_SHOWCASE: ViralShowcaseItem[] = [
  { id: "v1", title: "60-Second Studio Lighting Breakdown", platform: "Reels", views: "4.8M", saves: "182K saves", brand: "MONOLITH AUDIO", ratio: "9:16" },
  { id: "v2", title: "Packing One Bag for 14 Days of Shoots", platform: "Shorts", views: "3.2M", saves: "94K saves", brand: "NOMAD GEAR", ratio: "9:16" },
  { id: "v3", title: "Raw Color Grade Before & After", platform: "TikTok", views: "2.9M", saves: "141K saves", brand: "KINETIC STUDIO", ratio: "9:16" },
  { id: "v4", title: "Morning Reset in Tokyo Rain", platform: "Reels", views: "2.1M", saves: "88K saves", brand: "SOLSTICE RUN", ratio: "9:16" },
];

export const BRAND_ROSTER_TOP = [
  "AURA LABS",
  "MONOLITH AUDIO",
  "SOLSTICE RUN",
  "KINETIC STUDIO",
  "VERVE SKIN",
  "NOMAD GEAR",
];

export const BRAND_ROSTER_BOTTOM = [
  "ATELIER NORD",
  "FRAMEWORKS",
  "LUMEN OPTICS",
  "PALETTE COFFEE",
  "FIELD & FORM",
  "SONIC HOUSE",
];

export type DashboardRange = "7D" | "30D" | "90D";

export interface DashboardSnapshot {
  revenue: string;
  deals: string;
  dmLeads: string;
  reach: string;
  bars: { label: string; value: number; highlight?: boolean }[];
}

export const DASHBOARD_SNAPSHOTS: Record<DashboardRange, DashboardSnapshot> = {
  "7D": {
    revenue: "$12,400",
    deals: "5 Active",
    dmLeads: "1,840",
    reach: "2.1M",
    bars: [
      { label: "Mon", value: 48 },
      { label: "Tue", value: 66 },
      { label: "Wed", value: 58 },
      { label: "Thu", value: 84, highlight: true },
      { label: "Fri", value: 76 },
      { label: "Sat", value: 92, highlight: true },
      { label: "Sun", value: 64 },
    ],
  },
  "30D": {
    revenue: "$48,900",
    deals: "14 Active",
    dmLeads: "8,920",
    reach: "9.4M",
    bars: [
      { label: "W1", value: 54 },
      { label: "W2", value: 72 },
      { label: "W3", value: 96, highlight: true },
      { label: "W4", value: 88 },
      { label: "W5", value: 82 },
      { label: "W6", value: 100, highlight: true },
    ],
  },
  "90D": {
    revenue: "$142,600",
    deals: "38 Closed",
    dmLeads: "26.4K",
    reach: "28.7M",
    bars: [
      { label: "Oct", value: 64 },
      { label: "Nov", value: 86, highlight: true },
      { label: "Dec", value: 100, highlight: true },
    ],
  },
};

export const DASHBOARD_FEED = [
  { id: "f1", tag: "DEAL", title: "MONOLITH AUDIO signed Q1 Retainer", meta: "$18,000 · Net-15" },
  { id: "f2", tag: "AUTO DM", title: 'Keyword "KIT" sent 412 replies', meta: "98.6% delivered" },
  { id: "f3", tag: "KANBAN", title: "SOLSTICE rough cut approved", meta: "Ready to schedule" },
  { id: "f4", tag: "PAYOUT", title: "INV-2041 cleared to creator bank", meta: "$14,500 paid" },
];

export interface RateCardOption {
  id: string;
  label: string;
  detail: string;
  basePrice: number;
}

export const RATE_CARD_OPTIONS: RateCardOption[] = [
  { id: "reel", label: "1× Vertical Reel / TikTok", detail: "60s edited + pinned comment", basePrice: 2800 },
  { id: "short", label: "1× YouTube Short", detail: "Cross-posted hook + link in bio", basePrice: 2200 },
  { id: "stories", label: "3× Story Frames", detail: "Direct swipe link + auto DM rule", basePrice: 1200 },
  { id: "usage", label: "30-Day Paid Usage Rights", detail: "Brand whitelisting license", basePrice: 1600 },
  { id: "exclusive", label: "Category Exclusivity", detail: "30-day non-compete window", basePrice: 1900 },
];

export const CREATOR_TIERS = [
  { id: "rising", label: "Rising 50K", multiplier: 0.6 },
  { id: "pro", label: "Pro 250K", multiplier: 1 },
  { id: "macro", label: "Macro 1M+", multiplier: 2.1 },
] as const;