import { profile } from "@/content/profile";
import { buildDate } from "@/lib/site";
import { OverlapCard } from "@/components/ui/OverlapCard";
import { Download, GitHub, LinkedIn, Mail } from "@/components/ui/icons";
import { ButtonLink, Container } from "@/components/ui/primitives";

function Ledger() {
  return (
    <dl aria-label="Results" className="grid gap-x-12 border-t border-border sm:grid-cols-2">
      {profile.ledger.map((row) => (
        <div key={row.label} className="flex items-baseline gap-3 border-b border-border py-3.5">
          {/* Dotted leader is the dt's ::after, so the dl only holds dt/dd. */}
          <dt className="flex min-w-0 flex-1 items-baseline gap-3 text-sm text-muted after:min-w-6 after:flex-1 after:translate-y-[-0.2em] after:border-b after:border-dotted after:border-border-input/60 after:content-['']">
            {row.label}
          </dt>
          <dd className="font-mono text-base whitespace-nowrap text-fg tabular-nums">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" tabIndex={-1} className="outline-none">
      <Container className="pt-8 pb-16 sm:pt-16 md:pt-14 md:pb-16">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-12 xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-14">
          <div>
            <p className="text-sm text-muted">
              <span className="text-fg">
                {profile.role} at {profile.company}
              </span>
              <span aria-hidden="true" className="px-2 text-border-input">/</span>
              {profile.city}, {profile.utcLabel}
            </p>

            <h1 id="hero-title" className="mt-5 max-w-[22ch] text-display font-bold text-balance text-fg">
              {profile.claim}
            </h1>

            <p className="mt-6 max-w-[60ch] leading-relaxed text-muted sm:text-[1.0625rem]">{profile.intro}</p>
            <p className="mt-3 max-w-[60ch] leading-relaxed text-fg sm:text-[1.0625rem]">
              {profile.availability} <span className="text-muted">{profile.notice}</span>
            </p>

            <div className="mt-8 flex flex-wrap gap-2">
              <ButtonLink href={`mailto:${profile.email}`} variant="primary">
                <Mail />
                Email me
              </ButtonLink>
              <ButtonLink href={profile.cvHref} download>
                <Download />
                <span>
                  <span className="max-sm:sr-only">Download </span>CV
                </span>
              </ButtonLink>
              <ButtonLink href={profile.github} external className="w-11 px-0" title="GitHub">
                <GitHub size={18} />
                <span className="sr-only">GitHub</span>
              </ButtonLink>
              <ButtonLink href={profile.linkedin} external className="w-11 px-0" title="LinkedIn">
                <LinkedIn size={18} />
                <span className="sr-only">LinkedIn</span>
              </ButtonLink>
            </div>
          </div>

          <OverlapCard
            homeZone={profile.timeZone}
            homeLabel={profile.city}
            utcLabel={profile.utcLabel}
            workday={profile.workday}
            cities={profile.cities}
            builtAt={buildDate.getTime()}
            title={profile.copy.overlapTitle}
            legend={profile.copy.overlapLegend}
          />
        </div>

        <div className="mt-12">
          <Ledger />
        </div>
      </Container>
    </section>
  );
}
