import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { career, channels, lab, offair, type ChannelId } from "@/content/tv";
import { Ife } from "./Ife";
import { LabDemo } from "./LabDemo";
import { OffAirQuiz, Trivia } from "./OffAirQuiz";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

function Title({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <header className="mb-[1.8cqw]">
      <h2 className="text-[1.75em] leading-[1.05] font-bold tracking-[-0.02em] text-white">{children}</h2>
      {sub && <p className="mt-[0.6cqw] text-[#b9c3bb]">{sub}</p>}
    </header>
  );
}

function Guide() {
  const listed = channels.filter((c) => !c.hidden);
  return (
    <div>
      <Title sub="Pick a number, any number. Well, these numbers.">Tonight on NN-TV</Title>
      <ol className="divide-y divide-white/10 border-y border-white/10">
        {listed.map((c) => (
          <li key={c.id} className="break-inside-avoid">
            <button
              type="button"
              data-tune={c.number}
              className="group flex w-full items-baseline gap-[2cqw] py-[1.15cqw] text-left hover:bg-white/5 focus-visible:bg-white/10"
            >
              <span className="tv-osd w-[2.2ch] shrink-0 text-right text-[1.3em] leading-none">{c.number}</span>
              <span className="shrink-0 font-semibold whitespace-nowrap text-white group-hover:text-[#ffb27a]">{c.name}</span>
              <span className="min-w-0 truncate text-[#9fa99f]">{c.tagline}</span>
            </button>
          </li>
        ))}
        <li className="flex items-baseline gap-[2cqw] py-[1.15cqw]">
          <span className="tv-osd w-[2.4ch] shrink-0 text-right text-[1.35em] leading-none">B</span>
          <span className="shrink-0 font-semibold whitespace-nowrap text-white">Flip</span>
          <span className="min-w-0 truncate text-[#9fa99f]">Behind the scenes: the stack, wired up</span>
        </li>
      </ol>
    </div>
  );
}

function Career() {
  return (
    <div>
      <Title sub="Three jobs, real numbers. The long version is in Recruiter mode.">Career</Title>
      <ol className="space-y-[1.8cqw]">
        {career.map((r) => (
          <li key={r.company} className="grid break-inside-avoid grid-cols-[5.6em_1fr] gap-[2cqw]">
            <p className="pt-[0.1em] font-mono text-[0.86em] text-[#9dffb8]">{r.when}</p>
            <div>
              <p className="leading-snug font-semibold text-white">
                {r.title} <span className="font-normal text-[#b9c3bb]">· {r.company}</span>
              </p>
              <p className="mt-[0.4cqw] leading-snug text-[#cfd6cf]">{r.line}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-[1.8cqw] break-inside-avoid text-[0.9em] text-[#9fa99f]">
        {profile.education.degree}, {profile.education.school}, {profile.education.years}.
      </p>
    </div>
  );
}

function Lab() {
  return (
    <div>
      <Title sub="Stuff I build after hours. The LIVE ones you can click right here.">The Lab</Title>
      <ul className="grid gap-[1.4cqw] @sm:grid-cols-2">
        {lab.map((item) => (
          <li
            key={item.title}
            className="relative flex break-inside-avoid flex-col rounded-[1.2cqw] border border-white/10 bg-white/[0.04] p-[1.6cqw]"
          >
            <p className="flex items-center justify-between gap-2">
              <span className="text-[1.08em] font-semibold text-white">{item.title}</span>
              <span
                className={
                  "rounded-full px-[1em] py-[0.1em] font-mono text-[0.86em] " +
                  (item.status === "live"
                    ? "bg-[#ff3d3d] text-white"
                    : item.status === "code"
                      ? "border border-[#3ddc97]/60 text-[#9df3cc]"
                      : "border border-white/25 text-[#b9c3bb]")
                }
              >
                {item.status === "live" ? "● LIVE" : item.status === "code" ? "CODE" : "SOON"}
              </span>
            </p>
            <p className="mt-[0.6cqw] leading-snug text-[#cfd6cf]">{item.what}</p>
            <div className="mt-auto flex flex-wrap items-center gap-x-[1.6cqw] gap-y-1 pt-[1cqw]">
              <LabDemo item={item} />
              {item.code && item.status !== "soon" && (
                <a href={item.code} {...ext} className="text-[#ffb27a] underline underline-offset-4">
                  Code ↗
                </a>
              )}
              {item.status === "soon" && <span className="text-[#9fa99f]">Launching soon</span>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function OffAir() {
  return (
    <div>
      <Title sub={offair.intro}>Off-air</Title>
      <ul className="space-y-[0.8cqw]">
        {offair.hobbies.map((h) => (
          <li key={h.name} className="break-inside-avoid">
            <span className="font-semibold text-[#ffe7a6]">{h.name}.</span>{" "}
            <span className="text-[#cfd6cf]">{h.gloss}</span>
          </li>
        ))}
      </ul>
      <div className="mt-[1.8cqw] break-inside-avoid">
        <OffAirQuiz />
      </div>
      <div className="mt-[1.6cqw] break-inside-avoid">
        <Trivia />
      </div>
    </div>
  );
}

function TestCard() {
  const bars = ["#c0c0c0", "#c0c000", "#00c0c0", "#00c000", "#c000c0", "#c00000", "#0000c0"];
  return (
    <div className="absolute inset-0 flex flex-col">
      <div className="flex flex-1">
        {bars.map((b) => (
          <span key={b} className="flex-1" style={{ background: b }} />
        ))}
      </div>
      <div className="grid place-items-center bg-[#101010] py-[3cqw] text-center">
        <p className="tv-osd text-[2em]">NN-TV TEST CARD</p>
        <p className="text-[#c9d3c9]">You found the secret channel. The good stuff is on 77.</p>
      </div>
    </div>
  );
}

// Channels that lay themselves out (absolute) skip the pager.
export const fullBleed: ReadonlySet<ChannelId> = new Set(["inflight", "testcard"]);

export const panels: Record<ChannelId, ReactNode> = {
  guide: <Guide />,
  career: <Career />,
  lab: <Lab />,
  inflight: <Ife />,
  offair: <OffAir />,
  testcard: <TestCard />,
};
