"use client";

import { useState } from "react";
import { board } from "@/content/tv";

export function Board() {
  const [source, setSource] = useState(0);
  const lit = new Set<string>(board.sources[source]?.chips ?? []);

  return (
    <div className="tv-board absolute inset-0 overflow-auto p-[4cqw] text-[clamp(0.96rem,2.1cqw,1.15rem)]">
      <p className="tv-osd text-[1.4em]">BEHIND THE SCENES</p>
      <p className="mt-1 text-[#bfe9d3]">
        The back of the set. Pick something I built and the parts it runs on light up.
      </p>

      <div role="group" aria-label="Pick a project" className="mt-[3cqw] flex flex-wrap gap-[1.2cqw]">
        {board.sources.map((s, i) => (
          <button
            key={s.label}
            type="button"
            aria-pressed={i === source}
            onClick={() => setSource(i)}
            className={
              "rounded-full border px-[1.6cqw] py-[0.5cqw] font-mono text-[0.88em] " +
              (i === source
                ? "border-[#ff8a3d] bg-[#ff8a3d] text-[#0a0a0b]"
                : "border-[#2f6b52] text-[#bfe9d3] hover:border-[#3ddc97]")
            }
          >
            {s.label}
          </button>
        ))}
      </div>

      <ul aria-label="Stack" className="mt-[3.5cqw] grid grid-cols-2 gap-[1.4cqw] @sm:grid-cols-3 @md:grid-cols-4">
        {board.chips.map((chip) => (
          <li
            key={chip}
            data-lit={lit.has(chip)}
            className="tv-chip relative rounded-[0.8cqw] bg-[#10251c] px-[1.4cqw] py-[1.2cqw] text-center font-mono text-[0.88em] text-[#7fae97] shadow-[inset_0_0_0_1px_#2f6b52]"
          >
            <span aria-hidden="true" className="absolute top-1/2 -left-[1.4cqw] h-px w-[1.4cqw] bg-[#2f6b52]" />
            {chip}
            {lit.has(chip) && <span className="sr-only"> (used)</span>}
          </li>
        ))}
      </ul>
      <p className="mt-[3cqw] font-mono text-[0.88em] text-[#7fae97]">Press Flip again to turn it back around.</p>
    </div>
  );
}
