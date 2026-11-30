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

      {/* Redesign (owner, 1 Dec 2026): the photo IS the tile, not a framed
          picture floating inside a card. Name, icon and billing tag sit on a
          dark fade at the foot of the photo. Edge to edge and stacked on
          phones, like the full width photos elsewhere; a 2 by 2 grid of
          rounded tiles from tablet up. overflow-clip, never overflow-hidden:
          hidden makes a scroll container and freezes the photos' view()
          timelines (see globals.css). */}
      <ul className="-mx-6 mt-10 grid gap-1 md:mx-0 md:grid-cols-2 md:gap-4">
        {modalities.map((m) => {
          const Icon = serviceIcons[m.slug];
          return (
            <li key={m.slug}>
              <Link
                href={`/${m.slug}`}
                className="group relative block aspect-[4/3] overflow-clip bg-surface-sunken md:aspect-[16/11] md:rounded-[var(--radius-lg)]"
              >
                <picture className="absolute inset-0 block">
                  <source
                    type="image/avif"
                    srcSet={srcSet(m.slug, "avif")}
                    sizes="(min-width: 768px) 50vw, 100vw"
                  />
                  <img
                    src={`${ROOM_PHOTO[m.slug].src}-${(ROOM_PHOTO[m.slug].widths ?? DEFAULT_WIDTHS).at(-1)}.webp`}
                    srcSet={srcSet(m.slug, "webp")}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    alt={ROOM_PHOTO[m.slug].alt}
                    width={1024}
                    height={640}
                    loading="lazy"
                    decoding="async"
                    className="rr-svc-photo h-full w-full object-cover transition-transform duration-[var(--rr-dur-enter)] ease-[var(--rr-ease)] group-hover:scale-[1.04]"
                  />
                </picture>

                {/* The fade that carries the white text. Deeper on hover. */}
                <span
                  aria-hidden
                  className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.78)_0%,rgb(0_0_0/0.35)_38%,transparent_65%)] transition-opacity duration-[var(--rr-dur-base)] group-hover:opacity-90"
                />

                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 sm:p-7">
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm sm:h-11 sm:w-11"
                    >
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                    </span>
                    <h3 className="min-w-0 text-[1.3rem] font-semibold leading-[1.15] tracking-[-0.01em] text-white [overflow-wrap:anywhere] sm:text-[1.6rem]">
                      {m.name}
                      <span
                        aria-hidden
                        className="ml-2 inline-block transition-transform duration-[var(--rr-dur-base)] ease-[var(--rr-ease)] group-hover:translate-x-1"
                      >
                        &rarr;
                      </span>
                    </h3>
                  </span>

                  {/* Billing tag, as on the Referrers page: solid when fully
                      bulk billed, outlined otherwise. */}
                  <span
                    className={
                      "inline-flex w-fit max-w-[6rem] shrink-0 rounded-[0.9rem] px-2.5 py-1 text-center text-[0.72rem] font-semibold leading-tight sm:max-w-none sm:whitespace-nowrap sm:rounded-full sm:px-3 sm:text-[0.78rem] " +
                      (m.bulkBilled === "yes"
                        ? "bg-white text-accent"
                        : "border border-white/70 text-white")
                    }
                  >
                    {billingLabel(m.bulkBilled)}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
