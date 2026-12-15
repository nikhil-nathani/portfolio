import type { AnchorHTMLAttributes, ReactNode } from "react";

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function Container({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx("mx-auto w-full max-w-6xl px-5 sm:px-8", className)}>
      {children}
    </div>
  );
}

type Variant = "primary" | "secondary" | "quiet";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-accent-fg hover:bg-accent-hover",
  secondary:
    "border border-border bg-surface text-fg hover:border-border-input",
  quiet: "text-muted hover:bg-surface-2 hover:text-fg",
};

// Display is fixed to inline-flex. To hide a button responsively, wrap it;
// cx() does not resolve conflicting Tailwind classes.
export function buttonStyles(variant: Variant = "secondary", extra?: string) {
  return cx(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-3.5 text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.98]",
    variants[variant],
    extra,
  );
}

export function ButtonLink({
  variant = "secondary",
  className,
  external,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: Variant;
  external?: boolean;
}) {
  return (
    <a
      className={buttonStyles(variant, className)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...props}
    />
  );
}

export function Section({
  id,
  title,
  note,
  children,
}: {
  id: string;
  title: string;
  note?: ReactNode;
  children: ReactNode;
}) {
  const headingId = `${id}-title`;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      tabIndex={-1}
      className="border-t border-border py-20 outline-none [contain-intrinsic-size:auto_900px] [content-visibility:auto] md:py-24"
    >
      <Container className="grid gap-10 md:grid-cols-[11rem_1fr] md:gap-12 lg:grid-cols-[14rem_1fr]">
        <header className="md:sticky md:top-24 md:self-start">
          <h2
            id={headingId}
            className="text-2xl font-semibold tracking-[-0.02em] text-fg"
          >
            {title}
          </h2>
          {note && <p className="label mt-2">{note}</p>}
        </header>
        <div className="min-w-0">{children}</div>
      </Container>
    </section>
  );
}
