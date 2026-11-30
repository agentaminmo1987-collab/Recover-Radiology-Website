import Link from "next/link";
import { billingLabel, modalities, type ModalitySlug } from "@/lib/clinic";
import { Section, SectionLabel, H2 } from "@/components/ui";
import { serviceIcons } from "@/components/service-icons";

/**
 * Each card shows the practice's own photograph (owner's choices, 29 Nov 2026).
 * `widths` lists the sizes that exist; the default is 640, 1024 and 1600.
 */
const ROOM_PHOTO: Record<
  ModalitySlug,
  { src: string; alt: string; widths?: number[]; ext?: string[] }
> = {
  ultrasound: {
    src: "/img/clinic/ultrasound-room",
    alt: "Ultrasound room at Recover Radiology, with the examination bed and machine",
  },
  ct: {
    src: "/img/clinic/ct-room",
    alt: "CT scanner room at Recover Radiology, with a skylight above the scanner",
  },
  "x-ray": {
    // The shoot's X-ray room with the radiographer at the desk replaced by a
    // current team member, seen from behind (Higgsfield edit, 18 Nov 2026).
    src: "/img/clinic/xray-room-staffed",
    alt: "Digital X-ray room at Recover Radiology, with a radiographer at the control desk",
  },
  interventional: {
    // The second ultrasound room, from the current live site. Only 650px wide
    // there, so it ships at 640 and is not upscaled.
    src: "/img/clinic/ultrasound-room-2",
    alt: "Second ultrasound room at Recover Radiology, where image guided procedures are performed",
    widths: [640],
  },
};

/**
 * The four modalities.
 *
 * Fully server rendered, no client JavaScript. These previously carried
 * `data-slice` hooks so a background canvas could sync a per-modality treatment
 * to them; that canvas is gone and the hooks went with it.
 */
const DEFAULT_WIDTHS = [640, 1024, 1600];

function srcSet(slug: ModalitySlug, format: "avif" | "webp") {
  const p = ROOM_PHOTO[slug];
  return (p.widths ?? DEFAULT_WIDTHS).map((w) => `${p.src}-${w}.${format} ${w}w`).join(", ");
}

export function Services() {
  return (
    <Section id="services">
      {/* Micro title (owner, 1 Dec 2026). */}
      <SectionLabel>Our services</SectionLabel>
      <H2 className="mt-4">Our Radiology Services</H2>

      {/* rr-clip-lg, not overflow-hidden. overflow-hidden here made this list a
          scroll container, which froze the cards' view() timelines. See the
          class in globals.css. */}
      <ul className="rr-clip-lg mt-10 grid gap-px rounded-[var(--radius-lg)] border border-[var(--card-border)] bg-[var(--card-border)] md:grid-cols-2">
        {modalities.map((m, i) => (
          <li
            key={m.slug}
            // --i staggers the highlight across the four cards; --hl-to keeps
            // the heading's resting colour as ink, so what travels is the
            // sharpening from muted to full, not a recolour to green.
            style={
              { "--i": i, "--hl-to": "var(--fg)" } as React.CSSProperties
            }
            className="bg-[var(--card-bg)]"
          >
            <Link
              href={`/${m.slug}`}
              className="rr-svc-card group flex h-full flex-col p-6 transition-colors duration-[var(--rr-dur-base)] ease-[var(--rr-ease)] hover:bg-surface-sunken active:bg-surface-sunken sm:p-8 lg:p-10"
            >
              {/* No index numbers. They implied an order these four do not
                  have: nobody works through ultrasound to X-ray in sequence,
                  they arrive needing one. Removing them also lets the heading
                  sit flush with the copy and the figures below it, so each card
                  reads down a single left edge. */}
              {/* Name on the left, billing tag on the right at every width, as
                  on the Referrers page (owner, 30 Nov 2026). On phones the
                  card padding, icon and name step down a size to make room,
                  and a long name wraps rather than pushing the tag down. */}
              {/* Two-column widths: the row is always as tall as a two-line
                  name, so a long name (Interventional procedures) no longer
                  pushes its photo below its neighbour's (owner, 30 Nov 2026). */}
              <div className="flex items-center justify-between gap-3 md:min-h-[3.3rem] lg:min-h-[4.1rem] lg:gap-4">
              <h3 className="flex min-w-0 items-center gap-2 text-[1.1rem] font-semibold leading-[1.15] tracking-[-0.01em] sm:gap-3 sm:text-[1.35rem] lg:text-[1.75rem]">
                {/* Custom icon per service (owner, 30 Nov 2026). Its own
                    accent colour, so the scroll highlight on the name does not
                    recolour it. */}
                <span
                  aria-hidden
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] text-accent sm:h-11 sm:w-11 lg:h-12 lg:w-12"
                >
                  {(() => {
                    const Icon = serviceIcons[m.slug];
                    return <Icon className="h-5 w-5 sm:h-6 sm:w-6 lg:h-[26px] lg:w-[26px]" />;
                  })()}
                </span>
                {/* Name and arrow wrap together, so the arrow always follows
                    the last word. */}
                <span className="min-w-0 [overflow-wrap:anywhere]">
                  {m.name}
                  <span
                    aria-hidden
                    className="ml-2 hidden text-accent transition-transform duration-[var(--rr-dur-base)] ease-[var(--rr-ease)] group-hover:translate-x-1 lg:inline-block"
                  >
                    &rarr;
                  </span>
                </span>
              </h3>

              {/* Billing tag, the same one the Referrers page shows. Green
                  outline when fully bulk billed. */}
              <span
                className={
                  "inline-flex w-fit max-w-[5.5rem] shrink-0 rounded-[0.9rem] border px-2.5 py-1 text-center text-[0.72rem] font-semibold leading-tight sm:px-3 sm:text-[0.78rem] lg:max-w-none lg:whitespace-nowrap lg:rounded-[var(--radius-pill)] " +
                  (m.bulkBilled === "yes"
                    ? "border-accent text-accent"
                    : "border-[var(--border-strong)] text-fg-muted")
                }
              >
                {billingLabel(m.bulkBilled)}
              </span>
              </div>

              {/* The practice's own room photograph. Static for now (owner,
                  30 Nov 2026). */}
              {/* The photo fills the frame absolutely, so a taller source file can
                  never stretch one card's frame past its neighbour's. */}
              <div className="relative mt-6 aspect-[16/10] overflow-clip rounded-[var(--radius-md)] bg-surface-sunken">
                <picture className="absolute inset-0 block">
                  <source
                    type="image/avif"
                    srcSet={srcSet(m.slug, "avif")}
                    sizes="(min-width: 768px) 560px, 100vw"
                  />
                  <img
                    src={`${ROOM_PHOTO[m.slug].src}-${(ROOM_PHOTO[m.slug].widths ?? DEFAULT_WIDTHS).at(-1)}.webp`}
                    srcSet={srcSet(m.slug, "webp")}
                    sizes="(min-width: 768px) 560px, 100vw"
                    alt={ROOM_PHOTO[m.slug].alt}
                    width={1024}
                    height={640}
                    loading="lazy"
                    decoding="async"
                    className="rr-svc-photo h-full w-full object-cover transition-transform duration-[var(--rr-dur-enter)] ease-[var(--rr-ease)] group-hover:scale-[1.03]"
                  />
                </picture>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
