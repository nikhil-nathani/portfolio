import type { Metadata } from "next";
import { profile } from "@/content/profile";
import { buildDate } from "@/lib/site";
import { Header } from "@/components/sections/Header";
import { Experience } from "@/components/sections/Experience";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { Contact } from "@/components/sections/Contact";
import { OverlapCard } from "@/components/ui/OverlapCard";
import { VisitorOverlap } from "@/components/tv/VisitorOverlap";
import { Download, GitHub, LinkedIn, Mail } from "@/components/ui/icons";
import { ButtonLink, Container } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: `${profile.name}, ${profile.role} · Recruiter mode`,
  description:
    "The plain, printable version: role, availability, time zone, experience, projects and skills. Head of Technology in Jakarta, open to remote and relocation.",
  alternates: { canonical: "/cv" },
};

const highlights = [
  { stat: "~50%", title: "More sales leads", body: "I built the CRM and lead system at PT Dua Surya Dinamika." },
  { stat: "40+ hrs", title: "Saved every week", body: "Scripts, scheduled jobs and AI features in the ERP and CRM took over repetitive work." },
  { stat: "−30%", title: "Crashes on budget phones", body: "At Selleri I used Sentry to find the bugs and fix them." },
];

export default function RecruiterMode() {
  return (
    <>
      <Header page="cv" />
      <section aria-labelledby="cv-title" className="border-b border-border">
        <Container className="py-12 md:py-16">
          <p className="font-mono text-xs tracking-wide text-accent uppercase">Recruiter mode</p>
          <h1 id="cv-title" className="mt-3 text-4xl font-bold tracking-[-0.03em] text-fg md:text-5xl">
            {profile.name}
          </h1>
          <p className="mt-2 text-xl text-muted">{profile.role} · Full-stack, mobile and AI engineer</p>

          <dl className="mt-8 grid gap-x-10 gap-y-4 text-[0.9375rem] sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="label">Based in</dt>
              <dd className="mt-1 text-fg">
                {profile.city}, Indonesia ({profile.utcLabel})
              </dd>
            </div>
            <div>
              <dt className="label">Open to</dt>
              <dd className="mt-1 text-fg">Remote, or relocating to Singapore, Kuala Lumpur, Dubai, Sydney or Prague</dd>
            </div>
            <div>
              <dt className="label">Notice period</dt>
              <dd className="mt-1 text-fg">One month</dd>
            </div>
            <div>
              <dt className="label">Languages</dt>
              <dd className="mt-1 text-fg">English and Bahasa Indonesia (fluent), Hindi (conversational), some Spanish and French</dd>
            </div>
          </dl>

          <div className="no-print mt-8 flex flex-wrap gap-2">
            <ButtonLink href={`mailto:${profile.email}`} variant="primary">
              <Mail />
              {profile.email}
            </ButtonLink>
            <ButtonLink href={profile.cvHref} download>
              <Download />
              CV (PDF)
            </ButtonLink>
            <ButtonLink href={profile.linkedin} external>
              <LinkedIn />
              LinkedIn
            </ButtonLink>
            <ButtonLink href={profile.github} external>
              <GitHub />
              GitHub
            </ButtonLink>
          </div>
          <p className="mt-4 hidden text-sm print:block">
            {profile.email} · {profile.linkedin} · {profile.github}
          </p>
        </Container>
      </section>

      <section aria-labelledby="tz-title" className="border-b border-border">
        <Container className="grid gap-8 py-12 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-14">
          <div>
            <h2 id="tz-title" className="text-2xl font-semibold tracking-[-0.02em] text-fg">
              Working together across time zones
            </h2>
            <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-muted">
              <VisitorOverlap homeZone={profile.timeZone} workday={profile.workday} />
            </p>
            <h2 className="mt-10 text-2xl font-semibold tracking-[-0.02em] text-fg">Three results</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-3">
              {highlights.map((h) => (
                <li key={h.title} className="rounded-lg border border-border bg-surface p-5">
                  <p className="font-mono text-2xl text-fg tabular-nums">{h.stat}</p>
                  <p className="mt-1 font-medium text-fg">{h.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{h.body}</p>
                </li>
              ))}
            </ul>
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
        </Container>
      </section>

      <Experience />
      <Projects />
      <Skills />
      <Contact />
    </>
  );
}
