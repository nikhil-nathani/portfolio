import { profile, sections } from "@/content/profile";
import { CopyEmail } from "@/components/ui/CopyEmail";
import { Download, GitHub, LinkedIn } from "@/components/ui/icons";
import { ButtonLink, Section } from "@/components/ui/primitives";

export function Contact() {
  return (
    <Section id={sections.contact.id} title="Contact">
      <p className="max-w-[24ch] text-3xl leading-[1.15] font-bold tracking-[-0.025em] text-fg sm:text-4xl">
        {profile.copy.contactHeadline}
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-3">
        <a
          href={`mailto:${profile.email}`}
          className="min-h-11 py-2 font-mono text-lg break-all text-accent underline decoration-accent/40 underline-offset-[6px] transition-colors duration-150 hover:decoration-accent sm:text-2xl"
        >
          {profile.email}
        </a>
        <CopyEmail email={profile.email} compact />
      </div>

      <p className="mt-8 max-w-[60ch] text-[0.9375rem] leading-relaxed text-muted">
        {profile.copy.contactNote} {profile.notice}
      </p>

      <ul className="mt-8 flex flex-wrap gap-2">
        <li>
          <ButtonLink href={profile.linkedin} external>
            <LinkedIn />
            LinkedIn
          </ButtonLink>
        </li>
        <li>
          <ButtonLink href={profile.github} external>
            <GitHub />
            GitHub
          </ButtonLink>
        </li>
        <li>
          <ButtonLink href={profile.cvHref} download>
            <Download />
            Download CV
          </ButtonLink>
        </li>
      </ul>
    </Section>
  );
}
