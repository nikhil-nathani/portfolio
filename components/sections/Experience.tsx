import { Fragment, type ReactNode } from "react";
import { profile, sections } from "@/content/profile";
import { Section, cx } from "@/components/ui/primitives";

const NUMBER = /(?<!\w)([~+−]?\d+(?:–\d+)?\+?%?)(?!\w)/g;

function emphasiseNumbers(text: string): ReactNode {
  return text.split(NUMBER).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="font-mono text-[0.92em] text-fg tabular-nums">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

type Role = (typeof profile.experience)[number];

function Entry({ role }: { role: Role }) {
  const current = "current" in role && role.current;
  return (
    <li className="group grid gap-2 md:grid-cols-[10rem_1fr] md:gap-8">
      <p className="label pt-1 md:text-right">
        {role.start} – {role.end}
      </p>

      <div className="relative border-l border-border pb-14 pl-6 group-last:pb-0 md:pl-8">
        <span
          aria-hidden="true"
          className={cx(
            "absolute top-[0.55rem] -left-[4.5px] size-2 rounded-full",
            current ? "bg-accent" : "bg-border-input",
          )}
        />
        <h3 className="text-xl leading-snug font-semibold tracking-[-0.015em] text-fg">
          {role.title}
          <span className="font-normal text-muted"> at {role.company}</span>
        </h3>
        {"about" in role && <p className="mt-1.5 max-w-[60ch] text-sm text-subtle">{role.about}</p>}
        <p className="mt-2 font-mono text-xs text-subtle">
          <span className="sr-only">Stack: </span>
          {role.stack.join("  /  ")}
        </p>
        <ul className="mt-4 space-y-2.5 text-[0.9375rem] leading-relaxed text-muted">
          {role.bullets.map((b) => (
            <li key={b} className="flex gap-3">
              <span aria-hidden="true" className="mt-[0.8em] h-px w-2.5 shrink-0 bg-border-input" />
              <span className="max-w-[64ch]">{emphasiseNumbers(b)}</span>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

export function Experience() {
  const { education } = profile;
  return (
    <Section id={sections.experience.id} title="Experience" note="2021 – now">
      <ol>
        {profile.experience.map((role) => (
          <Entry key={role.company} role={role} />
        ))}
      </ol>

      <div className="mt-14 grid gap-2 border-t border-border pt-8 md:grid-cols-[10rem_1fr] md:gap-8">
        <p className="label pt-1 md:text-right">{education.years}</p>
        <div>
          <h3 className="text-base font-semibold text-fg">{education.degree}</h3>
          <p className="mt-1 text-sm text-muted">{education.school}</p>
        </div>
      </div>
    </Section>
  );
}
