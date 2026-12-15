"use client";

import { useSyncExternalStore } from "react";
import { clockIn, dayStates, utcOffsetHours } from "@/lib/overlap";

const noop = () => () => {};

function subscribeMinute(cb: () => void) {
  const id = setInterval(cb, 30_000);
  return () => clearInterval(id);
}
const minuteNow = () => Math.floor(Date.now() / 60_000);

function useVisitorZone() {
  return useSyncExternalStore(
    noop,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    () => null,
  );
}

function hh(h: number) {
  return `${String(((h % 24) + 24) % 24).padStart(2, "0")}:00`;
}

export function VisitorOverlap({
  homeZone,
  workday,
}: {
  homeZone: string;
  workday: { start: number; end: number };
}) {
  const zone = useVisitorZone();
  const minute = useSyncExternalStore(subscribeMinute, minuteNow, () => 0);
  if (!zone || !minute) {
    return (
      <span>
        Jakarta is UTC+7: most of the working day overlaps with Singapore and Kuala Lumpur, and a good part of it
        with Dubai, Sydney and Prague.
      </span>
    );
  }

  const now = new Date(minute * 60_000);
  const mine = utcOffsetHours(homeZone, now);
  const theirs = utcOffsetHours(zone, now);
  const states = dayStates(workday, mine, theirs);
  const both = states.map((s, h) => (s === "both" ? h : -1)).filter((h) => h >= 0);
  const city = zone.split("/").pop()?.replace(/_/g, " ") ?? zone;
  const diff = theirs - mine;

  if (zone === homeZone || diff === 0) {
    return <span>You&apos;re on my clock ({city}). We overlap the whole working day.</span>;
  }
  if (!both.length) {
    return (
      <span>
        You&apos;re in {city}, {Math.abs(diff)}h {diff > 0 ? "ahead of" : "behind"} me. Our 9 to 6s don&apos;t touch,
        so I&apos;ll answer while you sleep and we can pick one shared call slot.
      </span>
    );
  }
  const start = both[0]!;
  const end = both[both.length - 1]! + 1;
  return (
    <span>
      You&apos;re in {city} ({clockIn(zone, now).label} there). On a normal workday we overlap{" "}
      <strong className="font-semibold text-fg">{both.length}h</strong>: your {hh(start + diff)} to {hh(end + diff)}, my{" "}
      {hh(start)} to {hh(end)}.
    </span>
  );
}
