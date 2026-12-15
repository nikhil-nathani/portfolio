import { profile, sectionList, sections } from "@/content/profile";
import { CommandMenu, type Command } from "@/components/ui/CommandMenu";
import { MobileMenu } from "@/components/ui/MobileMenu";
import { ButtonLink, Container } from "@/components/ui/primitives";

const commands: Command[] = [
  { id: "copy", group: "Actions", label: "Copy email address", kind: "copy", target: profile.email, hint: profile.email },
  { id: "cv", group: "Actions", label: "Download CV", kind: "download", target: profile.cvHref, hint: "PDF" },
  { id: "mail", group: "Actions", label: "Write an email", kind: "mail", target: profile.email },
  ...sectionList.map((s): Command => ({
    id: `go-${s.id}`,
    group: "Go to",
    label: s.label,
    kind: "section",
    target: s.id,
  })),
  ...profile.sideProjects.flatMap((p): Command[] =>
    "href" in p
      ? [{ id: `project-${p.repo}`, group: "Projects", label: p.title, kind: "project", target: p.href, hint: "GitHub" }]
      : [],
  ),
  { id: "github", group: "Projects", label: "GitHub profile", kind: "github", target: profile.github },
  { id: "linkedin", group: "Projects", label: "LinkedIn", kind: "linkedin", target: profile.linkedin },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur-md">
      <Container className="flex h-14 items-center justify-between gap-4">
        <a
          href="#top"
          className="flex min-h-11 items-center text-[0.9375rem] font-semibold tracking-[-0.01em] whitespace-nowrap text-fg"
        >
          {profile.name}
        </a>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {sectionList.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="rounded-md px-3 py-2 text-sm text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-fg"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <CommandMenu commands={commands} />
          <div className="hidden md:block">
            <ButtonLink href={`#${sections.contact.id}`} className="min-h-9 px-3.5">
              Get in touch
            </ButtonLink>
          </div>
          <div className="md:hidden">
            <MobileMenu
              name={profile.name}
              sections={sectionList}
              email={profile.email}
              cvHref={profile.cvHref}
              github={profile.github}
              linkedin={profile.linkedin}
            />
          </div>
        </div>
      </Container>
    </header>
  );
}
