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
