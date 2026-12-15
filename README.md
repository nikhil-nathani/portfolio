# nikhil-nathani/portfolio

My personal site. One page, no CMS. All facts, numbers and most of the copy live in `content/profile.ts`, so updating the CV means editing one file.

Next.js 16 (App Router), TypeScript, Tailwind v4, deployed on Vercel.

The card at the top shows my 09:00–18:00 in Jakarta against the same hours in Singapore / KL, Dubai, Sydney and Prague. The bars are rendered on the server from `Intl` time-zone data at build time; only the clock and the "now" line run in the browser. Sydney and Prague change clocks in March/April and October, so redeploy after those dates (a weekly Vercel deploy hook does it).

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build
```

Needs Node 20.9+. Production builds need an absolute site URL for canonical links, the sitemap and the OG card: on Vercel it comes from `VERCEL_PROJECT_PRODUCTION_URL`; anywhere else set `NEXT_PUBLIC_SITE_URL`, e.g. `NEXT_PUBLIC_SITE_URL=https://example.com npm run build`. The build stops with an error if neither is set. `.env.development.local` only affects `next dev`.

The CV download points at `public/Nikhil_Nathani_CV_public.pdf` (also served at `/cv.pdf`).

Fonts: Schibsted Grotesk and IBM Plex Mono via `next/font`; static copies in `assets/fonts/` are only for the generated OG image. Both are SIL Open Font License.
