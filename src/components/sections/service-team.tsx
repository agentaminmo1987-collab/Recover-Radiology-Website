import { team, type ModalitySlug } from "@/lib/clinic";
import { Section, SectionLabel, ButtonLink } from "@/components/ui";

/**
 * "Your team" on a service page (owner, 30 Nov 2026): the people who perform
 * that modality, with a link to their group on the staff page.
 *
 * Ultrasound shows the sonographers; CT and X-ray show the radiographers, who
 * run both. Interventional is left out: its procedures are performed by
 * radiologists, and none are named on the team page yet.
 *
 * Names, roles and photos come only from `team` in clinic.ts, so a departure
 * there updates every service page in the same change.
 */
const GROUPS: Partial<
  Record<ModalitySlug, { who: "sonographers" | "radiographers"; anchor: string; line: string }>
> = {
  ultrasound: {
    who: "sonographers",
    anchor: "sonography",
    line: `Our ${team.sonographerCount} sonographers have ${team.combinedExperience}, and none of them are junior.`,
  },
  ct: {
    who: "radiographers",
    anchor: "radiography",
    line: "Our radiographers perform your CT, and talk you through each step as it happens.",
  },
  "x-ray": {
    who: "radiographers",
    anchor: "radiography",
    line: "Our radiographers perform your X-ray, and talk you through each step as it happens.",
  },
};

const LABEL: Record<string, string> = {
  ultrasound: "ultrasound",
  ct: "CT",
  "x-ray": "X-ray",
};

export function ServiceTeam({ slug }: { slug: ModalitySlug }) {
  const g = GROUPS[slug];
  if (!g) return null;
  const people = team[g.who];

  return (
    <Section className="border-t border-[var(--card-border)]">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
        <div>
          <SectionLabel>Meet the team</SectionLabel>
          <h2 className="mt-3 text-[clamp(1.7rem,3.6vw,2.4rem)] font-semibold tracking-[-0.02em]">
            Your {LABEL[slug]} team
          </h2>
          <p className="mt-5 max-w-[44ch] text-pretty leading-[1.65] text-fg-muted">{g.line}</p>
          <div className="mt-7">
            <ButtonLink href={`/our-team#${g.anchor}`} variant="ghost">
              Meet the team
            </ButtonLink>
          </div>
        </div>

        <ul
          className={
            "grid gap-x-4 gap-y-6 " +
            (people.length > 2 ? "grid-cols-3 sm:grid-cols-5" : "grid-cols-2 sm:max-w-[22rem]")
          }
        >
          {people.map((p) => (
            <li key={p.name} className="text-center">
              <div className="mx-auto aspect-square w-full max-w-[7.5rem] overflow-hidden rounded-full border border-[var(--card-border)] bg-surface-sunken">
                <picture>
                  <source type="image/avif" srcSet={`${p.photo}-400.avif`} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${p.photo}-400.webp`}
                    alt={`${p.name}, ${p.role} at Recover Radiology`}
                    width={400}
                    height={500}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                </picture>
              </div>
              <p className="mt-3 text-[1rem] font-semibold leading-tight tracking-[-0.01em]">
                {p.name}
              </p>
              <p className="mt-1 text-[0.82rem] leading-snug text-fg-subtle">{p.role}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
