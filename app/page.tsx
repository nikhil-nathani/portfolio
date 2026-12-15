import Link from "next/link";
import { profile } from "@/content/profile";
import { siteUrl } from "@/lib/site";
import { Header } from "@/components/sections/Header";
import { Tv } from "@/components/tv/Tv";
import { panels } from "@/components/tv/panels";
import { VisitorOverlap } from "@/components/tv/VisitorOverlap";
import { Download, GitHub, LinkedIn, Mail } from "@/components/ui/icons";
import { ButtonLink, Container } from "@/components/ui/primitives";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  url: siteUrl,
  email: profile.email,
  address: { "@type": "PostalAddress", addressLocality: profile.city, addressCountry: profile.countryCode },
  worksFor: { "@type": "Organization", name: profile.company },
  alumniOf: { "@type": "CollegeOrUniversity", name: profile.education.school },
  sameAs: [profile.github, profile.linkedin],
};

export default function Home() {
  return (
    <>
      <Header page="tv" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />

      <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(80%_60%_at_72%_40%,#1d1a20_0%,#0a0a0b_70%)]"
        />
        {/* The 3D room is portalled in here after first paint. */}
        <div id="tv-scene-root" className="absolute inset-0 -z-10" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-b from-transparent to-bg" />

        <div className="mx-auto grid w-full max-w-[100rem] items-start gap-8 px-5 pt-8 pb-12 sm:px-8 lg:grid-cols-[minmax(0,0.62fr)_minmax(0,1fr)] lg:gap-10 lg:px-10 lg:pt-[6.5rem] lg:pb-14">
          <div className="hero-copy max-w-[36rem] lg:pt-6">
            <p className="font-mono text-xs tracking-wide text-accent uppercase">
              {profile.name} · {profile.role}
            </p>
            <h1
              id="hero-title"
              className="mt-4 text-[clamp(2.1rem,2.2vw+1.3rem,3.3rem)] leading-[1.04] font-bold tracking-[-0.03em] text-balance text-fg"
            >
              {profile.claim}
            </h1>
            <p className="mt-5 text-[1.0625rem] leading-relaxed text-muted">{profile.intro}</p>
            <p className="mt-4 leading-relaxed text-fg">
              {profile.city}, {profile.utcLabel}. {profile.availability}{" "}
              <span className="text-muted">One month&apos;s notice.</span>
            </p>

            <div id="contact-actions" className="mt-7 flex flex-wrap gap-2">
              <ButtonLink href={`mailto:${profile.email}`} variant="primary">
                <Mail />
                Email me
              </ButtonLink>
              <ButtonLink href={profile.cvHref} download>
                <Download />
                CV (PDF)
              </ButtonLink>
              <Link href="/cv" className="inline-flex min-h-11 items-center rounded-md border border-border bg-surface px-3.5 text-sm font-medium text-fg transition-colors hover:border-border-input">
                Recruiter mode
              </Link>
            </div>
            <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              <span className="font-mono text-xs text-subtle">{profile.email}</span>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 hover:text-fg">
                <LinkedIn /> LinkedIn
              </a>
              <a href={profile.github} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 hover:text-fg">
                <GitHub /> GitHub
              </a>
            </p>
          </div>

          <div className="-mx-3 sm:mx-0">
            <Tv panels={panels} />
          </div>
        </div>
      </section>

      <section aria-labelledby="overlap-title" className="border-t border-border">
        <Container className="grid gap-4 py-10 md:grid-cols-[14rem_1fr] md:gap-12">
          <h2 id="overlap-title" className="font-mono text-xs tracking-wide text-subtle uppercase">
            Your time vs mine
          </h2>
          <p className="max-w-[60ch] text-lg leading-relaxed text-muted">
            <VisitorOverlap homeZone={profile.timeZone} workday={profile.workday} />
          </p>
        </Container>
      </section>

    </>
  );
}
