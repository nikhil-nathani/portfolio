import { profile, sections } from "@/content/profile";
import { Section } from "@/components/ui/primitives";

export function Skills() {
  return (
    <Section id={sections.skills.id} title="Skills">
      <dl className="divide-y divide-border border-y border-border">
        {profile.skills.map((group) => (
          <div
            key={group.name}
            className="grid gap-1.5 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6"
          >
            <dt className="label pt-0.5">{group.name}</dt>
            <dd className="text-[0.9375rem] leading-relaxed text-fg">
              {group.items.join(", ")}
            </dd>
          </div>
        ))}
        <div className="grid gap-1.5 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
          <dt className="label pt-0.5">Spoken</dt>
          <dd className="text-[0.9375rem] leading-relaxed text-fg">
            {profile.spokenLanguages}
          </dd>
        </div>
      </dl>
    </Section>
  );
}
