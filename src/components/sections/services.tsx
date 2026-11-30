import Link from "next/link";
import { billingLabel, modalities, type ModalitySlug } from "@/lib/clinic";
import { Section, H2 } from "@/components/ui";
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
      <H2>Our Services</H2>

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
              className="group flex h-full flex-col p-8 transition-colors duration-[var(--rr-dur-base)] ease-[var(--rr-ease)] hover:bg-surface-sunken md:p-10"
            >
              {/* No index numbers. They implied an order these four do not
                  have: nobody works through ultrasound to X-ray in sequence,
                  they arrive needing one. Removing them also lets the heading
                  sit flush with the copy and the figures below it, so each card
                  reads down a single left edge. */}
              {/* Name on the left, billing tag on the right, as on the
                  Referrers page (owner, 30 Nov 2026). A firm rule per width so
                  all four cards match: below lg every tag sits under its name;
                  from lg the tag stays right and a long name wraps instead. */}
              <div className="flex flex-col items-start gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
              <h3 className="rr-hl__title inline-flex items-center gap-3 text-[1.5rem] font-semibold tracking-[-0.01em] md:text-[1.75rem] lg:min-w-0">
                {/* Custom icon per service (owner, 30 Nov 2026). Its own
                    accent colour, so the scroll highlight on the name does not
                    recolour it. */}
                <span
                  aria-hidden
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] text-accent md:h-12 md:w-12"
                >
                  {(() => {
                    const Icon = serviceIcons[m.slug];
                    return <Icon className="h-6 w-6 md:h-[26px] md:w-[26px]" />;
                  })()}
                </span>
                {m.name}
                <span
                  aria-hidden
                  className="text-accent transition-transform duration-[var(--rr-dur-base)] ease-[var(--rr-ease)] group-hover:translate-x-1"
                >
                  &rarr;
                </span>
              </h3>

              {/* Billing tag, the same one the Referrers page shows. Green
                  outline when fully bulk billed. */}
              <span
                className={
                  "inline-flex w-fit shrink-0 rounded-[var(--radius-pill)] border px-3 py-1 text-[0.8rem] font-semibold " +
                  (m.bulkBilled === "yes"
                    ? "border-accent text-accent"
                    : "border-[var(--border-strong)] text-fg-muted")
                }
              >
                {billingLabel(m.bulkBilled)}
              </span>
              </div>

              {/* The highlight. Wipes in beneath the name as the card comes up
                  the screen, matching the trust band above it. */}
              <span aria-hidden className="rr-hl__rule mt-4 block h-px w-full" />

              {/* The practice's own room photograph, from the 2026-08-12 shoot. */}
              <div className="mt-6 aspect-[16/10] overflow-hidden rounded-[var(--radius-md)] bg-surface-sunken">
                <picture>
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
                    className="h-full w-full object-cover transition-transform duration-[var(--rr-dur-enter)] ease-[var(--rr-ease)] group-hover:scale-[1.03]"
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
