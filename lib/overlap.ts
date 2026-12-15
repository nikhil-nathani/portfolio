export type HourState = "off" | "mine" | "theirs" | "both";
export type Workday = { start: number; end: number };

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(timeZone: string) {
  let f = formatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
    });
    formatters.set(timeZone, f);
  }
  return f;
}

function wallClock(timeZone: string, at: Date) {
  const parts = formatter(timeZone).formatToParts(at);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
  };
}

export function utcOffsetHours(timeZone: string, at: Date): number {
  const w = wallClock(timeZone, at);
  const asUtc = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute);
  const atMinute = Math.floor(at.getTime() / 60_000) * 60_000;
  return Math.round((asUtc - atMinute) / 60_000) / 60;
}

export function clockIn(timeZone: string, at: Date) {
  const { hour, minute } = wallClock(timeZone, at);
  return { hour, minute, label: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}` };
}

// One entry per hour of *my* day (home time zone), 00:00 to 23:00.
export function dayStates(workday: Workday, homeOffset: number, theirOffset: number): HourState[] {
  const working = (hour: number) => {
    const h = ((hour % 24) + 24) % 24;
    return h >= workday.start && h < workday.end;
  };
  const shift = theirOffset - homeOffset;
  return Array.from({ length: 24 }, (_, h) => {
    const mine = working(h);
    const theirs = working(h + shift);
    if (mine && theirs) return "both";
    if (mine) return "mine";
    if (theirs) return "theirs";
    return "off";
  });
}

export function formatOffset(hours: number) {
  return `${hours >= 0 ? "+" : "−"}${Math.abs(hours)}h`;
}

export function zoneSummary<C extends { timeZone: string }>(
  home: string,
  workday: Workday,
  cities: readonly C[],
  at: Date,
) {
  const homeOffset = utcOffsetHours(home, at);
  const rows = cities.map((c) => {
    const offset = utcOffsetHours(c.timeZone, at);
    const states = dayStates(workday, homeOffset, offset);
    return {
      ...c,
      diff: offset - homeOffset,
      states,
      overlap: states.filter((s) => s === "both").length,
    };
  });
  return { home: dayStates(workday, homeOffset, homeOffset), rows };
}
