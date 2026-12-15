"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import type { LabItem } from "@/content/tv";

// Live demos load only on request, full-screen inside the TV, sandboxed.
export function LabDemo({ item }: { item: LabItem }) {
  const [playing, setPlaying] = useState(false);
  if (item.status !== "live" || !item.demo) return null;
  const screen = typeof document !== "undefined" ? document.querySelector(".tv-screen") : null;
  return (
    <>
      <button
        type="button"
        onClick={() => setPlaying(true)}
        className="rounded-full bg-[#3ddc97] px-[1.6cqw] py-[0.3cqw] font-medium text-[#04130c]"
      >
        ▶ Watch live
      </button>
      <a href={item.demo} target="_blank" rel="noopener noreferrer" className="text-[#9df3cc] underline underline-offset-4">
        Open ↗
      </a>
      {playing &&
        screen &&
        createPortal(
          <div className="absolute inset-0 z-[8] bg-black">
            <iframe
              src={item.demo}
              title={`${item.title} live demo`}
              className="h-full w-full border-0 bg-white"
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
              referrerPolicy="no-referrer"
              loading="lazy"
            />
            <button
              type="button"
              onClick={() => setPlaying(false)}
              className="absolute right-2 bottom-2 rounded-full bg-black/85 px-3 py-1.5 text-sm text-white ring-1 ring-white/30"
            >
              Close demo
            </button>
          </div>,
          screen,
        )}
    </>
  );
}
