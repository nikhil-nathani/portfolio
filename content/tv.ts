import { profile } from "./profile";

export type ChannelId = "guide" | "career" | "lab" | "inflight" | "offair" | "testcard";

export type Channel = {
  id: ChannelId;
  number: number;
  name: string;
  tagline: string;
  /** One-line stat shown on the paired phone. */
  headline: string;
  /** Screen glow colour in the 3D room. */
  glow: string;
  /** Hidden channels are reachable by number only. */
  hidden?: boolean;
};

// Surf order for CH+/CH-. CH 0 is the easter egg.
export const channels: readonly Channel[] = [
  { id: "guide", number: 1, name: "Guide", tagline: "You are here", headline: "Pick a channel", glow: "#ff8a3d" },
  { id: "career", number: 2, name: "Career", tagline: "Three jobs, real numbers", headline: "−30% crashes, +20% sales", glow: "#7fb4ff" },
  { id: "lab", number: 3, name: "Lab", tagline: "Side projects you can poke", headline: "2 live demos", glow: "#3ddc97" },
  { id: "inflight", number: 77, name: "In-flight", tagline: "Seat 77A. Fasten your seatbelt", headline: "~50% more leads", glow: "#4fb6ff" },
  { id: "offair", number: 9, name: "Off-air", tagline: "Padel, pickleball, Indonesian trivia", headline: "Padel > meetings", glow: "#ffd166" },
  { id: "testcard", number: 0, name: "Test card", tagline: "Nothing to see here", headline: "1 kHz of pure joy", glow: "#ffffff", hidden: true },
];

export const surfOrder = channels.filter((c) => !c.hidden);

export const ticker = [
  "Head of Technology, team of 3",
  "Built an ERP, a CRM, a mobile app and a RAG chatbot",
  "IFE for Lion Group and Pelita Air",
  `${profile.city}, ${profile.utcLabel}`,
  "Remote or relocation",
  "1 month's notice",
  "Sourced and edgescanner are LIVE on CH 3",
] as const;

export const career = [
  {
    when: "2024–now",
    title: "Head of Technology",
    company: "PT Dua Surya Dinamika",
    line: "Me plus 3 devs shipped 4 systems used daily by 20 to 50 people. The CRM lifted leads ~50%.",
  },
  {
    when: "2023–24",
    title: "Front End Engineer",
    company: "Astra International",
    line: "Revamped the app on React Native Ignite and cut redundant API calls to save server costs.",
  },
  {
    when: "2021–23",
    title: "Front End Engineer",
    company: "Selleri",
    line: "Cut crashes on budget phones by 30% with Sentry. The search I built raised sales 20%.",
  },
] as const;

export const inflight = {
  seat: "77A",
  flight: "NN77",
  company: "PT Dua Surya Dinamika",
  plain: "Wireless in-flight entertainment for Lion Group and Pelita Air, covering 77% of the Indonesian aviation market.",
  aside: "Yes, the channel number is on purpose. No, I can't get you an upgrade.",
  crew: "Me plus 3 developers. I set direction, pick the stack, review the code and own delivery.",
  systemsNote: "4 systems, used every day by 20 to 50 people.",
  features: [
    { title: "The CRM", body: "Built the CRM and lead system.", stat: "~50%", statLabel: "more leads" },
    { title: "The Automation", body: "Scripts, jobs and AI in the ERP and CRM.", stat: "40+ hrs", statLabel: "saved a week" },
    { title: "The Swap", body: "Paid SaaS and vendors, replaced in-house.", stat: "3+", statLabel: "tools replaced" },
  ],
  stack: ["Next.js", "React", "React Native (Expo)", "NestJS", "PostgreSQL", "Supabase"],
  // Moving-map destinations: the cities I'd relocate to.
  route: [
    { code: "SIN", label: "Singapore", lon: 103.8, lat: 1.35, timeZone: "Asia/Singapore" },
    { code: "KUL", label: "Kuala Lumpur", lon: 101.7, lat: 3.14, timeZone: "Asia/Kuala_Lumpur" },
    { code: "DXB", label: "Dubai", lon: 55.3, lat: 25.2, timeZone: "Asia/Dubai" },
    { code: "SYD", label: "Sydney", lon: 151.2, lat: -33.9, timeZone: "Australia/Sydney" },
    { code: "PRG", label: "Prague", lon: 14.4, lat: 50.1, timeZone: "Europe/Prague" },
  ],
  origin: { code: "CGK", label: "Jakarta", lon: 106.8, lat: -6.2 },
} as const;

export type LabItem = {
  title: string;
  what: string;
  status: "live" | "code" | "soon";
  demo?: string;
  code?: string;
};

// Flip status to "live" once a GitHub Pages demo is public.
export const lab: readonly LabItem[] = [
  {
    title: "Sourced",
    what: "Ask your documents a question in your language. Every answer points to the exact passage.",
    status: "live",
    demo: "https://nikhil-nathani.github.io/rag-knowledge-assistant/",
    code: "https://github.com/nikhil-nathani/rag-knowledge-assistant",
  },
  {
    title: "edgescanner",
    what: "Read-only Polymarket terminal: signal scoring, paper trading, a pessimistic backtest.",
    status: "live",
    demo: "https://nikhil-nathani.github.io/polymarket-edge-scanner/",
    code: "https://github.com/nikhil-nathani/polymarket-edge-scanner",
  },
  {
    title: "Backroom",
    what: "n8n and LLM back office: WhatsApp leads, invoices, human approvals. EU to Australia presets.",
    status: "code",
    code: "https://github.com/nikhil-nathani/n8n-ai-automation-playbook",
  },
  {
    title: "Nudge",
    what: "Lead pipeline CRM that merges duplicate leads and nags until someone replies.",
    status: "live",
    demo: "https://nikhil-nathani.github.io/nudge-crm/",
    code: "https://github.com/nikhil-nathani/nudge-crm",
  },
];

export const offair = {
  intro: "When the screen's off, I'm probably on a court.",
  hobbies: [
    { name: "Padel", gloss: "Doubles tennis in a glass box. Walls are in play." },
    { name: "Pickleball", gloss: "Tennis, badminton and ping-pong had a baby. I can't stop." },
    { name: "Gym", gloss: "Lifting heavy things so I stop thinking about bugs." },
  ],
  quiz: {
    question: "How many islands does Indonesia have?",
    options: ["About 1,000", "About 6,000", "17,000+"],
    answer: 2,
    reveal: "More than 17,000. Nobody has finished counting the small ones.",
  },
  trivia: [
    "WIB means Waktu Indonesia Barat, Western Indonesia Time. That's UTC+7, my clock.",
    "Indonesia runs on three time zones: WIB, WITA and WIT.",
    "Terima kasih means thank you. Learn that one first.",
    "Nasi goreng is fried rice, and yes, it counts as breakfast.",
  ],
} as const;

// "Behind the scenes" board: every chip is a real tool, lit by where I used it.
export const board = {
  chips: [
    "Next.js", "React", "React Native", "TypeScript", "Node.js", "NestJS", "PostgreSQL",
    "pgvector", "Supabase", "Claude", "LLM APIs", "RAG", "n8n", "CI", "Sentry",
    "WordPress", "Unity", "ASP.NET", "SQL Server", "Drizzle",
  ],
  sources: [
    { label: "DSD (in-flight)", chips: ["Next.js", "React", "React Native", "NestJS", "PostgreSQL", "Supabase", "RAG", "LLM APIs"] },
    { label: "Sourced", chips: ["Next.js", "PostgreSQL", "pgvector", "Claude", "RAG"] },
    { label: "edgescanner", chips: ["Next.js"] },
    { label: "Backroom", chips: ["n8n", "LLM APIs", "CI"] },
    { label: "Nudge", chips: ["Next.js", "PostgreSQL", "Drizzle"] },
    { label: "Selleri", chips: ["React Native", "React", "WordPress", "Sentry"] },
    { label: "Astra", chips: ["React Native", "React"] },
    { label: "Broken Brakes", chips: ["Unity"] },
    { label: "Post Graduate System", chips: ["ASP.NET", "SQL Server"] },
  ],
} as const;
