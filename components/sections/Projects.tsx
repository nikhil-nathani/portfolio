import { profile, sections } from "@/content/profile";
import { ArrowUpRight } from "@/components/ui/icons";
import { Section } from "@/components/ui/primitives";

type Project =
  | (typeof profile.sideProjects)[number]
  | (typeof profile.earlierProjects)[number];

function ProjectRow({ project }: { project: Project }) {
  const href = "href" in project ? project.href : undefined;
  const repo = "repo" in project ? project.repo : undefined;
  const note = "note" in project ? project.note : undefined;
  const demo = "demo" in project ? project.demo : undefined;
  const meta = [repo, note].filter(Boolean).join(" · ");

  return (
    <li className="group relative grid gap-1 py-6 md:grid-cols-[10rem_1fr] md:gap-8">
      <p className="label pt-1.5 md:text-right">{project.year}</p>
      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-6">
          <h4 className="text-lg font-semibold tracking-[-0.015em] text-fg transition-colors duration-150 group-has-[a:hover]:text-accent sm:text-xl">
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                // Stretched link: the whole row is the click target.
                className="outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent"
              >
                {project.title}
                <span className="sr-only"> (GitHub, opens in a new tab)</span>
              </a>
            ) : (
              project.title
            )}
          </h4>
          {href && (
            <ArrowUpRight
              size={18}
              className="shrink-0 text-subtle transition-[color,transform] duration-150 group-has-[a:hover]:translate-x-0.5 group-has-[a:hover]:-translate-y-0.5 group-has-[a:hover]:text-accent"
            />
          )}
        </div>
        {meta && <p className="label mt-1">{meta}</p>}
        <p className="mt-3 max-w-[62ch] text-[0.9375rem] leading-relaxed text-muted">
          {project.summary}
        </p>
        {project.stack.length > 0 && (
          <p className="mt-2.5 font-mono text-xs text-subtle">
            <span className="sr-only">Stack: </span>
            {project.stack.join("  /  ")}
          </p>
        )}
        {demo && (
          <a
            href={demo}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 mt-3 inline-flex min-h-11 items-center gap-2 rounded-md border border-accent/50 px-3 text-sm font-medium text-fg hover:border-accent"
          >
            <span aria-hidden="true" className="size-2 rounded-full bg-[#ff3d3d]" />
            Live demo
            <ArrowUpRight size={14} />
          </a>
        )}
      </div>
    </li>
  );
}

function Group({ title, projects }: { title: string; projects: readonly Project[] }) {
  return (
    <div className="mt-12 first:mt-0">
      <h3 className="label border-b border-border pb-3 md:pl-[calc(10rem+2rem)]">{title}</h3>
      <ul className="divide-y divide-border">
        {projects.map((p) => (
          <ProjectRow key={p.title} project={p} />
        ))}
      </ul>
    </div>
  );
}

export function Projects() {
  return (
    <Section id={sections.projects.id} title="Projects">
      <Group title="Side projects, in progress" projects={profile.sideProjects} />
      <Group title="Earlier" projects={profile.earlierProjects} />
    </Section>
  );
}
