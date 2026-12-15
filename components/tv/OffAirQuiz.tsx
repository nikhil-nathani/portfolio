"use client";

import { useState, useSyncExternalStore } from "react";
import { offair } from "@/content/tv";
import { useReducedMotion } from "./useMedia";

export function OffAirQuiz() {
  const [picked, setPicked] = useState<number | null>(null);
  const q = offair.quiz;
  return (
    <div className="rounded-[1.2cqw] border border-[#ffd166]/30 bg-black/30 p-[1.6cqw]">
      <p className="font-medium text-[#ffe7a6]">{q.question}</p>
      <div className="mt-[1cqw] flex flex-wrap gap-[1cqw]">
        {q.options.map((o, i) => (
          <button
            key={o}
            type="button"
            onClick={() => setPicked(i)}
            aria-pressed={picked === i}
            className={
              "rounded-full border px-[1.8cqw] py-[0.4cqw] " +
              (picked === null
                ? "border-[#ffd166]/50 hover:bg-[#ffd166]/10"
                : i === q.answer
                  ? "border-[#3ddc97] bg-[#3ddc97]/15 text-[#c9f7e2]"
                  : picked === i
                    ? "border-[#ff6b6b] text-[#ffb3b3] line-through"
                    : "border-white/15 text-white/60")
            }
          >
            {o}
          </button>
        ))}
      </div>
      <p role="status" className="mt-[1cqw] min-h-[1.4em] text-[#e8e2cf]">
        {picked === null ? "" : picked === q.answer ? `Correct. ${q.reveal}` : `Nope. ${q.reveal}`}
      </p>
    </div>
  );
}

function subscribe(cb: () => void) {
  const id = setInterval(cb, 6000);
  return () => clearInterval(id);
}
const tick = () => Math.floor(Date.now() / 6000);

// One fact at a time. Rotates every 6 s; with reduced motion it waits for "Next".
export function Trivia() {
  const reduced = useReducedMotion();
  const auto = useSyncExternalStore(subscribe, tick, () => 0);
  const [offset, setOffset] = useState(0);
  const i = ((reduced ? 0 : auto) + offset) % offair.trivia.length;
  return (
    <p className="flex items-start gap-[1.2cqw] text-[#cfd6cf]">
      <span className="tv-osd shrink-0 text-[1.1em]">FACT</span>
      <span aria-live="off" className="flex-1">{offair.trivia[i]}</span>
      <button
        type="button"
        onClick={() => setOffset((o) => o + 1)}
        className="shrink-0 rounded-full border border-white/20 px-[1.2cqw] text-[0.9em] hover:border-white/40"
      >
        Next
      </button>
    </p>
  );
}
