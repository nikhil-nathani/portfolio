import { profile } from "@/content/profile";

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Set NEXT_PUBLIC_SITE_URL (e.g. https://example.com) before building. " +
        "Canonical links, the sitemap and the OG card need an absolute URL. " +
        "On Vercel it falls back to VERCEL_PROJECT_PRODUCTION_URL automatically.",
    );
  }
  return "http://localhost:3000";
}

export const siteUrl = resolveSiteUrl();

export const siteTitle = `${profile.name}, ${profile.role}`;

export const siteDescription =
  "Head of Technology in Jakarta. 5+ years building web and mobile products in React, Next.js, React Native and Node.js, plus LLM, RAG and automation work.";

export const buildDate = new Date();
