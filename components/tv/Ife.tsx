"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { mapDots } from "@/content/mapdots";
import { profile } from "@/content/profile";
import { inflight } from "@/content/tv";
import { clockIn, zoneSummary } from "@/lib/overlap";

const M = mapDots;
const x = (lon: number) => (lon - M.lon0) / M.step;
const y = (lat: number) => (M.lat1 - lat) / M.step;

function landPath() {
  let d = "";
  for (let i = 0; i < M.hex.length; i++) {
    const n = parseInt(M.hex[i]!, 16);
    for (let b = 0; b < 4; b++) {
      if (!(n & (8 >> b))) continue;
      const cell = i * 4 + b;
      const c = cell % M.cols;
      const r = Math.floor(cell / M.cols);
      if (r >= M.rows) continue;
      d += `M${c + 0.28} ${r + 0.28}h.44v.44h-.44z`;
    }
  }
  return d;
}

function arc(fromLon: number, fromLat: number, toLon: number, toLat: number) {
  const x1 = x(fromLon), y1 = y(fromLat), x2 = x(toLon), y2 = y(toLat);
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1);
  // Bow every route north (up on the map) a little, like a great-circle line.
  return `M${x1} ${y1}Q${mx} ${my - Math.max(2, len * 0.28)} ${x2} ${y2}`;
}

const MINUTE = 60_000;
const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 30_000);
  return () => clearInterval(id);
};
const nowMinute = () => Math.floor(Date.now() / MINUTE);

export function Ife({ reduced = false }: { reduced?: boolean }) {
  const minute = useSyncExternalStore(subscribe, nowMinute, () => 0);
  const [active, setActive] = useState<string | null>(null);
  const land = useMemo(() => landPath(), []);
  const o = inflight.origin;

  const rows = useMemo(() => {
    if (!minute) return null;
    const at = new Date(minute * MINUTE);
    const { rows } = zoneSummary(profile.timeZone, profile.workday, inflight.route, at);
    return new Map(rows.map((r) => [r.code, { overlap: r.overlap, local: clockIn(r.timeZone, at).label }]));
  }, [minute]);
  const jakarta = minute ? clockIn(profile.timeZone, new Date(minute * MINUTE)).label : "";

  return (
    <div className="ife absolute inset-0 flex flex-col bg-[radial-gradient(120%_90%_at_80%_0%,#123a5c_0%,#0a1b2e_45%,#060d17_100%)] p-[3.2cqw] text-[#e6f1ff]">
      <div className="flex items-center justify-between gap-3 font-mono text-[0.86em] text-[#8fb6dc]">
        <span>
          ✈ {inflight.flight} · Seat {inflight.seat}
        </span>
        <span className="hidden @sm:inline">CGK → SIN · KUL · DXB · SYD · PRG</span>
        <span>
          {profile.city} {jakarta}
        </span>
      </div>

      <div className="mt-[1.4cqw] grid min-h-0 flex-1 gap-[1.8cqw] @md:grid-cols-[1.6fr_1fr]">
        <figure className="relative min-h-0 overflow-hidden rounded-[1.4cqw] bg-[#061322] ring-1 ring-white/10">
          <svg
            viewBox={`0 4 ${M.cols} ${M.rows - 8}`}
            className="h-full w-full"
            role="img"
            aria-label="Moving map: flight NN77 from Jakarta to Singapore, Kuala Lumpur, Dubai, Sydney and Prague, with working-hours overlap for each city"
          >
            <path d={land} fill="#2d5d86" />
            {inflight.route.map((c, i) => {
              const d = arc(o.lon, o.lat, c.lon, c.lat);
              const on = active === c.code;
              return (
                <g key={c.code}>
                  <path
                    d={d}
                    fill="none"
                    stroke={on ? "#ffb27a" : "#ff8a3d"}
                    strokeWidth={on ? 0.45 : 0.28}
                    strokeDasharray=".8 .7"
                    className={reduced ? "" : "ife-route"}
                    style={{ animationDelay: `${-i * 0.6}s` }}
                  />
                  {!reduced && (
                    <path d="M0 -.9 L.6 .7 L0 .35 L-.6 .7Z" fill="#fff">
                      <animateMotion dur={`${7 + i * 1.3}s`} repeatCount="indefinite" rotate="auto" path={d} begin={`${-i * 1.7}s`} />
                    </path>
                  )}
                </g>
              );
            })}
            <circle cx={x(o.lon)} cy={y(o.lat)} r=".9" fill="#ff8a3d" />
            <circle cx={x(o.lon)} cy={y(o.lat)} r="1.8" fill="none" stroke="#ff8a3d" strokeWidth=".2" className={reduced ? "" : "ife-ping"} />
            <text x={x(o.lon) + 1.4} y={y(o.lat) + 2.4} className="fill-[#ffd2b0] font-mono" fontSize="1.9">
              CGK
            </text>
            {inflight.route.map((c) => {
              const r = rows?.get(c.code);
              const right = c.lon > 120 || c.code === "KUL";
              return (
                <g
                  key={c.code}
                  onMouseEnter={() => setActive(c.code)}
                  onMouseLeave={() => setActive(null)}
                >
                  <circle cx={x(c.lon)} cy={y(c.lat)} r=".7" fill="#e6f1ff" />
                  <text
                    x={x(c.lon) + (right ? 1.2 : -1.2)}
                    y={y(c.lat) + (c.code === "KUL" ? -1.2 : c.code === "SIN" ? 2.2 : 0.6)}
                    textAnchor={right ? "start" : "end"}
                    fontSize="1.9"
                    className="fill-[#e6f1ff] font-mono"
                  >
                    {c.code}
                    {r ? ` ${r.overlap}h` : ""}
                  </text>
                </g>
              );
            })}
          </svg>
          <figcaption className="absolute right-[1.4cqw] bottom-[1.2cqw] left-[1.4cqw] hidden font-mono text-[0.86em] leading-snug text-[#9fc3e6] @md:block">
            Hours of overlap with my 9 to 6 in each city I&apos;d move to.
          </figcaption>
        </figure>

        <p className="hidden text-[0.95em] leading-snug text-[#cfe2f5] @md:block">
          <strong className="text-white">{inflight.company}.</strong> {inflight.plain}{" "}
          <a href={profile.companySite} target="_blank" rel="noopener noreferrer" className="text-[#7fd0ff] underline underline-offset-2">
            Source
          </a>
          <span className="mt-[1.2cqw] block text-[0.92em] text-[#9fc3e6]">{inflight.crew}</span>
        </p>
      </div>

      <ul className="mt-[1.4cqw] grid grid-cols-3 gap-[1.2cqw]">
        {inflight.features.map((f) => (
          <li key={f.title} className="rounded-[1.2cqw] bg-white/[0.07] px-[1.6cqw] py-[1.1cqw] ring-1 ring-white/10">
            <span className="block text-[0.9em] font-semibold text-[#cfe2f5]">{f.title}</span>
            <span className="mt-[0.3cqw] block text-[1.55em] leading-none font-bold text-white tabular-nums">{f.stat}</span>
            <span className="text-[0.88em] text-[#8fb6dc]">{f.statLabel}</span>
          </li>
        ))}
      </ul>

      <div className="mt-[1.4cqw] flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[0.86em] text-[#9fc3e6]">
        <span>{inflight.systemsNote}</span>
        <span className="hidden italic @md:inline">{inflight.aside}</span>
      </div>
    </div>
  );
}
