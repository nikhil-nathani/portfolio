# nikhil-nathani/portfolio

My personal site, built as NN-TV: a retro TV you can channel-surf, sitting in a dim airline cabin. I run tech at a wireless in-flight entertainment company, so the screen is the point. CH 77 turns the set into a seat-back screen.

Next.js 16 (App Router), TypeScript, Tailwind v4, three.js with React Three Fiber, deployed on Vercel.

## What's where

- `/`: the TV. Name, role, location, availability, email and CV are plain HTML above the fold before any JavaScript runs.
- `/cv`: Recruiter mode. The same facts as a plain, printable page.
- `/remote`: the phone remote. Open it by scanning the QR code from **Pair phone** under the TV.

Content lives in `content/profile.ts` (facts) and `content/tv.ts` (channels and copy). Lab demos go live by setting `demoLive: true` in `content/tv.ts`.

## How the TV stays fast

- The facts (role, company, numbers, location, availability, email, CV) are server-rendered HTML next to the TV. The TV itself starts as a light boot screen and mounts its channels after hydration on desktop, or on the first scroll or tap on phones.
- Screen content is real DOM, so it's selectable, readable by screen readers and indexable. The 3D set is drawn around it and lines up with the DOM screen every frame. Channels that run long page like teletext (P1/2) instead of scrolling.
- The 3D (three.js + R3F, lit by three's built-in room environment) loads on the first real interaction, and only on hardware GPUs. Software renderers keep the CSS TV. Reduced motion keeps the 3D but renders single frames on demand and skips the intro. Add `?gpu=force` to test 3D in a software-rendered browser.
- Phones get a thin-bezel portrait screen and a lighter scene: lower pixel ratio, about 30 fps, paused when off-screen.
- Sound is synthesized with WebAudio (static, knob clicks, the seatbelt chime on CH 77) and stays off until you press Sound.

## Phone remote

The phone and the laptop talk through [ntfy.sh](https://ntfy.sh) topics, so there's no backend to run and no API key in the client. Topic names are random, and every message is HMAC-signed with a key that only exists in the QR code's URL fragment. The phone moves the key into sessionStorage and strips it from the address bar, so a reload reconnects as the same device. The TV locks onto the first phone (a new phone can take over after a minute of silence), checks freshness against ntfy's server clock, rejects replays, rate-limits commands, and says goodbye when a session ends. If pairing fails, the on-screen remote and keyboard still work.

Security headers (CSP, frame-ancestors, referrer and permissions policies) are set in `next.config.ts`. Lab demos run in a sandboxed iframe.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
NEXT_PUBLIC_SITE_URL=https://example.com npm run build
```

Needs Node 20.9+. Production builds need an absolute site URL: on Vercel it comes from `VERCEL_PROJECT_PRODUCTION_URL`, anywhere else set `NEXT_PUBLIC_SITE_URL`. The build stops with an error if neither is set.

Fonts: Schibsted Grotesk, IBM Plex Mono and VT323 via `next/font`; static copies in `assets/fonts/` are only for the generated OG image. All SIL Open Font License.
