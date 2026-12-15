import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";
import { zoneSummary, type HourState } from "@/lib/overlap";
import { colors } from "@/lib/theme";

export const alt = `${profile.name}, ${profile.role}. ${profile.claim}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

const cellColor: Record<HourState, string> = {
  off: colors.surface2,
  mine: colors.surface2,
  theirs: colors.borderInput,
  both: colors.accent,
};

export default async function OpengraphImage() {
  const [bold, medium, mono] = await Promise.all([
    font("schibsted-grotesk-latin-700-normal.woff"),
    font("schibsted-grotesk-latin-500-normal.woff"),
    font("ibm-plex-mono-latin-400-normal.woff"),
  ]);
  // Bars only, no hour counts: this image is cached and outlives DST changes.
  const { rows } = zoneSummary(profile.timeZone, profile.workday, profile.cities, new Date());

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: colors.bg,
          color: colors.fg,
          fontFamily: "Schibsted",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, fontWeight: 500, color: colors.muted }}>
          <span style={{ color: colors.fg }}>{profile.name}</span>
          <span style={{ margin: "0 14px", color: colors.borderInput }}>/</span>
          <span>{profile.role}</span>
          <span style={{ margin: "0 14px", color: colors.borderInput }}>/</span>
          <span>
            {profile.city}, {profile.utcLabel}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 68,
            fontWeight: 700,
            letterSpacing: -2.5,
            lineHeight: 1.05,
            maxWidth: 1000,
          }}
        >
          {profile.claim}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {rows.map((r) => (
            <div key={r.timeZone} style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <span style={{ width: 120, fontFamily: "Plex", fontSize: 18, color: colors.muted }}>
                {r.short}
              </span>
              <div style={{ display: "flex", gap: 3 }}>
                {r.states.map((s, h) => (
                  <div
                    key={h}
                    style={{ width: 34, height: 12, borderRadius: 2, background: cellColor[s] }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Schibsted", data: bold, weight: 700, style: "normal" },
        { name: "Schibsted", data: medium, weight: 500, style: "normal" },
        { name: "Plex", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
