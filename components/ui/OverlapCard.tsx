import { formatOffset, zoneSummary, type HourState, type Workday } from "@/lib/overlap";
import { ClockText, NowLine } from "./LiveClock";
import { cx } from "./primitives";

type City = { label: string; short: string; timeZone: string };

const cell: Record<HourState, string> = {
  off: "bg-surface-2",
  mine: "bg-surface-2",
  theirs: "bg-border-input",
  both: "bg-accent",
};

const ROW = "grid grid-cols-[5.25rem_1fr_2.25rem] items-center gap-3";

function Bar({ states, label, home }: { states: HourState[]; label: string; home?: boolean }) {
  return (
    <div role="img" aria-label={label} className="grid h-2.5 grid-cols-24 gap-px">
      {states.map((s, h) => (
        <span
          key={h}
          className={cx(
            home ? (s === "off" ? cell.off : "bg-muted") : cell[s],
            h === 0 && "rounded-l-[2px]",
            h === 23 && "rounded-r-[2px]",
          )}
        />
      ))}
    </div>
  );
}

// Rendered on the server. Offsets are computed at build time, so redeploy after
// Sydney or Prague change clocks; only the clock and the "now" line run in the browser.
export function OverlapCard({
  homeZone,
  homeLabel,
  utcLabel,
  workday,
  cities,
  builtAt,
  title,
  legend,
}: {
  homeZone: string;
  homeLabel: string;
  utcLabel: string;
  workday: Workday;
  cities: readonly City[];
  builtAt: number;
  title: string;
  legend: string;
}) {
  const { home, rows } = zoneSummary(homeZone, workday, cities, new Date(builtAt));
  const overlaps = rows.map((r) => r.overlap);
  const least = Math.min(...overlaps);
  const most = Math.max(...overlaps);
  const pad = (h: number) => `${String(h).padStart(2, "0")}:00`;

  return (
    <figure className="rounded-lg border border-border bg-surface p-5 sm:p-6" aria-labelledby="overlap-title">
      <div className="flex items-baseline justify-between gap-4">
        <figcaption id="overlap-title" className="text-sm font-medium text-fg">
          {title}
        </figcaption>
        <p className="font-mono text-sm text-fg tabular-nums">
          <span className="sr-only">Time in {homeLabel} now: </span>
          <ClockText timeZone={homeZone} builtAt={builtAt} />
          <span className="text-subtle"> {utcLabel}</span>
        </p>
      </div>
      <p className="label mt-1">
        {legend.split(/(\d\d:\d\d–\d\d:\d\d)/).map((part, i) =>
          i % 2 ? (
            <span key={i} className="whitespace-nowrap">
              {part}
            </span>
          ) : (
            part
          ),
        )}
      </p>

      <div className="relative mt-6">
        <ul className="space-y-3.5">
          <li className={ROW}>
            <span className="text-[0.8125rem] font-medium text-fg">{homeLabel}</span>
            <Bar
              states={home}
              label={`My working hours: ${pad(workday.start)} to ${pad(workday.end)} ${homeLabel} time`}
              home
            />
            <span className="label text-right">me</span>
          </li>
          {rows.map((r) => (
            <li key={r.timeZone} className={ROW}>
              <span className="text-[0.8125rem] leading-tight text-muted">
                {r.short}
                <span className="label block text-[0.6875rem]">{formatOffset(r.diff)}</span>
              </span>
              <Bar states={r.states} label={`${r.label}: ${r.overlap} hours of overlap`} />
              <span className="text-right font-mono text-[0.8125rem] text-fg tabular-nums">{r.overlap}h</span>
            </li>
          ))}
        </ul>

        {/* Spans the bar column only: 5.25rem label + 0.75rem gap on the left, 2.25rem + gap on the right. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-[-6px] right-[3rem] left-[6rem]">
          <NowLine timeZone={homeZone} builtAt={builtAt} />
        </div>
      </div>

      <div aria-hidden="true" className={cx("label mt-2 text-[0.6875rem]", ROW)}>
        <span />
        <span className="flex justify-between tabular-nums">
          <span>00</span>
          <span>06</span>
          <span>12</span>
          <span>18</span>
          <span>24</span>
        </span>
        <span />
      </div>

      <p className="mt-5 border-t border-border pt-4 text-sm text-muted">
        {least === most ? least : `${least}–${most}`} hours of overlap with every city I&apos;m open to.
      </p>
    </figure>
  );
}
