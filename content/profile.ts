type Role = {
  title: string;
  company: string;
  about?: string;
  start: string;
  end: string;
  current?: boolean;
  stack: readonly string[];
  bullets: readonly string[];
};

type Project = {
  title: string;
  repo?: string;
  href?: string;
  note?: string;
  year: string;
  summary: string;
  stack: readonly string[];
};

type Ledger = { value: string; label: string };

type City = { label: string; short: string; timeZone: string };

type Profile = {
  name: string;
  role: string;
  company: string;
  city: string;
  countryCode: string;
  timeZone: string;
  utcLabel: string;
  workday: { start: number; end: number };
  claim: string;
  intro: string;
  availability: string;
  notice: string;
  cities: readonly City[];
  email: string;
  cvHref: string;
  github: string;
  linkedin: string;
  sourceRepo: string;
  ledger: readonly Ledger[];
  experience: readonly Role[];
  education: { degree: string; school: string; years: string };
  sideProjects: readonly Project[];
  earlierProjects: readonly Project[];
  skills: readonly { name: string; items: readonly string[] }[];
  spokenLanguages: string;
  copy: {
    overlapTitle: string;
    overlapLegend: string;
    contactHeadline: string;
    contactNote: string;
  };
  lastUpdated: string;
};

export const profile = {
  name: "Nikhil Nathani",
  role: "Head of Technology",
  company: "PT Dua Surya Dinamika",
  city: "Jakarta",
  countryCode: "ID",
  timeZone: "Asia/Jakarta",
  utcLabel: "UTC+7",
  workday: { start: 9, end: 18 },

  claim:
    "I lead the team that built the ERP, CRM, mobile app and RAG chatbot our company runs on.",
  intro:
    "We provide wireless in-flight entertainment for Lion Group and Pelita Air. I've spent 5+ years on web and mobile products in React, Next.js, React Native and Node.js, and now build LLM features into our ERP and CRM.",
  availability:
    "I'm open to remote work, or to moving to Singapore, Kuala Lumpur, Dubai, Sydney or Prague.",
  notice: "One month's notice.",
  cities: [
    { label: "Singapore & Kuala Lumpur", short: "SG / KL", timeZone: "Asia/Singapore" },
    { label: "Dubai", short: "Dubai", timeZone: "Asia/Dubai" },
    { label: "Sydney", short: "Sydney", timeZone: "Australia/Sydney" },
    { label: "Prague", short: "Prague", timeZone: "Europe/Prague" },
  ],

  email: "nikhilnathani022@gmail.com",
  cvHref: "/Nikhil_Nathani_CV_public.pdf",
  github: "https://github.com/nikhil-nathani",
  linkedin: "https://www.linkedin.com/in/nikhilnathani/",
  sourceRepo: "https://github.com/nikhil-nathani/portfolio",

  ledger: [
    { value: "40+ hrs", label: "Staff hours saved a week" },
    { value: "~50%", label: "More sales leads from the new CRM" },
    { value: "20–50", label: "Daily users of our 4 systems" },
    { value: "−30%", label: "Crashes on budget phones (Selleri)" },
  ],

  experience: [
    {
      title: "Head of Technology",
      company: "PT Dua Surya Dinamika",
      about:
        "Wireless in-flight entertainment for Lion Group and Pelita Air, covering 77% of the Indonesian aviation market.",
      start: "Sep 2024",
      end: "Present",
      current: true,
      stack: ["Next.js", "React", "React Native (Expo)", "Node.js (NestJS)", "PostgreSQL", "Supabase"],
      bullets: [
        "Lead a team of 3 developers: set technical direction, choose the stack, review code and own delivery.",
        "Shipped 4 systems that 20–50 staff use every day: an ERP and inventory dashboard, a CRM and lead system, a mobile app and a RAG chatbot.",
        "The CRM alone lifted sales leads by about 50%.",
        "Automated CMS work and repetitive technical tasks with scripts, scheduled jobs and AI features in the ERP and CRM, saving staff 40+ hours a week.",
        "Replaced 3+ paid SaaS tools and outside vendors with our own systems.",
        "Manage outside vendors and turn what management needs into technical plans and timelines.",
      ],
    },
    {
      title: "Front End Engineer",
      company: "Astra International",
      start: "Mar 2023",
      end: "Apr 2024",
      stack: ["React Native (Ignite)", "React"],
      bullets: [
        "Found the places the app could break and added safeguards against unexpected crashes.",
        "Went through the endpoints the app called and removed redundant calls, which saved server costs.",
        "Built meeting-room booking across buildings and floors.",
        "Revamped the app on React Native Ignite.",
      ],
    },
    {
      title: "Front End Engineer",
      company: "Selleri",
      start: "Jul 2021",
      end: "Mar 2023",
      stack: ["React Native", "React", "WordPress / WooCommerce", "Sentry"],
      bullets: [
        "Used Sentry to find bugs and cut crashes on budget devices by 30%.",
        "Built a photo-sharing feature that converted 20% of users.",
        "Search I built raised sales by 20%.",
        "Added product and supplier filters, which led to a 10% conversion in sales.",
        "Set up the WordPress / WooCommerce site and ran its SEO, sending visitors into the app through Universal Links.",
      ],
    },
  ],

  education: {
    degree: "BSc (Hons) Information Technology",
    school: "Taylor's University, Malaysia",
    years: "2018 – 2021",
  },

  sideProjects: [
    {
      title: "Kantor: an n8n back office",
      repo: "n8n-ai-automation-playbook",
      href: "https://github.com/nikhil-nathani/n8n-ai-automation-playbook",
      year: "2026",
      summary:
        "n8n and LLM workflows for a Southeast Asian SME: WhatsApp lead intake, IDR invoice extraction and Telegram approvals. Self-hosted in queue mode, with a CI check that validates every workflow.",
      stack: ["n8n", "LLM", "Queue mode", "CI"],
    },
    {
      title: "Document Q&A with citations",
      repo: "rag-knowledge-assistant",
      note: "Repo not public yet",
      year: "2026",
      summary:
        "Chat with your own documents. Answers stream in and cite the passages they came from.",
      stack: ["Next.js", "Postgres / pgvector", "Claude"],
    },
    {
      title: "Polymarket edge scanner",
      repo: "polymarket-edge-scanner",
      note: "Repo not public yet",
      year: "2026",
      summary:
        "Read-only Polymarket analytics: market signals, ranking, paper trading and backtests, with a Next.js dashboard.",
      stack: ["Next.js"],
    },
  ],

  earlierProjects: [
    {
      title: "Broken Brakes",
      note: "Google Play",
      year: "2021",
      summary:
        "An endless runner I built in Unity after work, in Crossy Road's art style. It has Google Play Games high scores and got 50 downloads.",
      stack: ["Unity"],
    },
    {
      title: "Post Graduate System",
      note: "Taylor's University",
      year: "2021",
      summary:
        "An ASP.NET and SQL Server web app that Program Directors use to track postgraduate students. Built in a team of three.",
      stack: ["ASP.NET", "SQL Server"],
    },
  ],

  skills: [
    {
      name: "Web & mobile",
      items: ["TypeScript", "JavaScript", "React", "Next.js", "React Native (Expo)", "Tailwind", "Redux", "Zustand", "React Query"],
    },
    {
      name: "Backend & data",
      items: ["Node.js (Express, NestJS)", "ASP.NET / C#", "Python", "GraphQL", "PostgreSQL", "MySQL", "SQL Server", "Supabase", "Firebase", "MongoDB"],
    },
    {
      name: "Cloud",
      items: ["AWS (EC2, Lambda, S3, RDS, DynamoDB, Redshift)", "Vercel", "Cloudflare", "CI/CD"],
    },
    {
      name: "AI & automation",
      items: ["LLM APIs", "RAG / vector search", "AI agents and tool use", "n8n (self-hosted)", "AI-assisted development"],
    },
    {
      name: "Other",
      items: ["Team leadership", "Code review", "SEO", "WordPress", "Sentry", "Unity"],
    },
  ],

  spokenLanguages:
    "English and Bahasa Indonesia (fluent), Hindi (conversational), Spanish and French (elementary).",

  copy: {
    overlapTitle: "Working-hours overlap",
    overlapLegend:
      "Jakarta time. Grey: their 09:00–18:00. Orange: overlap with my 09:00–18:00.",
    contactHeadline: "Hiring for full-stack, mobile or AI engineering? Email me.",
    contactNote: "I'm in Jakarta (UTC+7). Email is the fastest way to reach me.",
  },

  lastUpdated: "2026-12-15",
} as const satisfies Profile;

export const sections = {
  projects: { id: "projects", label: "Projects" },
  experience: { id: "experience", label: "Experience" },
  skills: { id: "skills", label: "Skills" },
  contact: { id: "contact", label: "Contact" },
} as const;

export const sectionList = Object.values(sections);
