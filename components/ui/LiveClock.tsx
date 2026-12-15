"use client";

import { useSyncExternalStore } from "react";
import { clockIn } from "@/lib/overlap";

const MINUTE = 60_000;

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 20_000);
  return () => clearInterval(timer);
}

const currentMinute = () => Math.floor(Date.now() / MINUTE);

// Server HTML shows the build-time clock; the client swaps in the real time
// after hydration without a mismatch.
function useClock(timeZone: string, builtAt: number) {
  const minute = useSyncExternalStore(subscribe, currentMinute, () =>
    Math.floor(builtAt / MINUTE),
  );
  return clockIn(timeZone, new Date(minute * MINUTE));
}

export function ClockText({ timeZone, builtAt }: { timeZone: string; builtAt: number }) {
  return <time>{useClock(timeZone, builtAt).label}</time>;
}

export function NowLine({ timeZone, builtAt }: { timeZone: string; builtAt: number }) {
  const { hour, minute } = useClock(timeZone, builtAt);
  return (
    <span
      aria-hidden="true"
      className="absolute inset-y-0 w-px bg-fg/70"
      style={{ left: `${((hour + minute / 60) / 24) * 100}%` }}
    />
  );
}
