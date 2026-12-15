import { profile } from "@/content/profile";
import { buildDate } from "@/lib/site";
import { ArrowUpRight } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";

const updated = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
}).format(new Date(profile.lastUpdated));

export function Footer() {
  return (
    <footer className="border-t border-border">
      <Container className="flex flex-col gap-1 py-8 text-sm text-subtle sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {buildDate.getFullYear()} {profile.name}. Updated {updated}.
        </p>
        <a
          href={profile.sourceRepo}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1 text-muted transition-colors duration-150 hover:text-fg"
        >
          Source on GitHub
          <ArrowUpRight size={14} />
        </a>
      </Container>
    </footer>
  );
}
