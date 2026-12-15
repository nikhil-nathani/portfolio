import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Keep Next from writing AGENTS.md / upgrade notes into the repo on `next dev`.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
  async headers() {
    // Static pages carry inline bootstrap scripts and JSON-LD, so scripts need
    // 'unsafe-inline'; everything else is locked to this origin plus the two
    // services the TV talks to (ntfy.sh for the phone remote, GitHub Pages demos).
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self'",
      "connect-src 'self' https://ntfy.sh wss://ntfy.sh",
      "frame-src https://nikhil-nathani.github.io",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; ");
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/cv.pdf",
        destination: "/Nikhil_Nathani_CV_public.pdf",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
