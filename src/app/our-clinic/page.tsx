import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { clinic } from "@/lib/clinic";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BookingBar } from "@/components/booking-bar";
import { Section, SectionLabel, ButtonLink , CallButton} from "@/components/ui";

export const metadata: Metadata = {
  title: "Our clinic",
  description: `Inside ${clinic.name} at ${clinic.address.full}. Reception, waiting area, CT, X-ray and ultrasound rooms.`,
  alternates: { canonical: "/our-clinic" },
  openGraph: {
    title: `Our clinic | ${clinic.name}`,
    description: `Inside ${clinic.name} in ${clinic.address.suburb}.`,
    url: "/our-clinic",
  },
};

/**
 * Real photography of the actual practice.
 *
 * This page exists because it is the strongest honest trust signal available.
 * AHPRA section 133 removes testimonials and ratings, so what is left is
 * showing people exactly where they are coming and what it looks like. For
 * someone anxious about a scan, recognising the room before they arrive does
 * more than any adjective.
 *
 * Rooms only (owner, 30 Nov 2026): the signage photo was removed. The one
 * staffed frame is the X-ray room with a current radiographer seen from
 * behind; photos of people who have left the practice are never used.
 */
const rooms = [
  {
    src: "/img/clinic/reception",
    alt: "Reception desk at Recover Radiology, with the waiting area beyond",
    title: "Reception",
    body: "Where you check in. Bring your referral and your Medicare card, and our clerical team will take it from there.",
    wide: true,
  },
  {
    src: "/img/clinic/waiting-room",
    alt: "Waiting area with seating, natural timber flooring and plants",
    title: "Waiting area",
    body: "Most people are not waiting long. Most scans are completed within 20 minutes.",
  },
  {
    src: "/img/clinic/ct-room",
    alt: "CT scanner room with a skylight above the scanner",
    title: "CT",
    body: "The scanner sits under a skylight. A standard scan takes about 15 minutes, or 30 with contrast.",
  },
  {
    // The X-ray room with a current radiographer at the desk, seen from
    // behind (owner, 30 Nov 2026; same photo as the home page X-ray card).
    src: "/img/clinic/xray-room-staffed",
    alt: "Digital X-ray room at Recover Radiology, with a radiographer at the control desk",
    title: "X-ray",
    body: "Book ahead for the shortest wait. We also accept walk-ins during business hours, usually same day.",
  },
  {
    src: "/img/clinic/ultrasound-room",
    alt: "Ultrasound room with the examination bed and machine",
    title: "Ultrasound",
    body: "No ionising radiation. Musculoskeletal, vascular, obstetric, female health, paediatric and general scans are all performed here.",
  },
  {
    src: "/img/clinic/exterior",
    alt: "Recover Radiology street frontage, with X-ray, CT scan, ultrasound and interventional signage above the entrance",
    title: "Finding us",
    body: `${clinic.address.full}. On the ground floor of Morphett Vale Family Practice, next to Chemist King. Look for the sign above the entrance. Parking is at the door.`,
    wide: true,
  },
];

export default function OurClinicPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="pb-[88px] sm:pb-0">
        <Section className="pt-[var(--rr-space-xl)]">
          <SectionLabel>Our clinic</SectionLabel>
          <h1 className="mt-4 max-w-[18ch] text-balance text-[clamp(2.4rem,6vw,4rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
            Have a look before you come in
          </h1>
          <p className="mt-6 max-w-[56ch] text-pretty text-[1.15rem] leading-[1.5] text-fg-muted">
            Knowing what a room looks like before you walk into it takes some of
            the edge off. This is the practice as it actually is, in{" "}
            {clinic.address.suburb}.
          </p>
        </Section>

        <Section tone="raised" className="border-y border-[var(--card-border)]">
          <div className="grid gap-8 md:grid-cols-2 md:gap-10">
            {rooms.map((r) => (
              <figure
                key={r.title}
                className={r.wide ? "md:col-span-2" : undefined}
              >
                <div
                  // Edge to edge on phones, framed in the grid from tablet up
                  // (owner, 1 Dec 2026).
                  className={`relative -mx-6 overflow-hidden md:mx-0 md:rounded-[var(--radius-lg)] md:border md:border-[var(--card-border)] ${
                    r.wide ? "aspect-[21/9]" : "aspect-[3/2]"
                  }`}
                >
                  <Image
                    src={`${r.src}-1600.avif`}
                    alt={r.alt}
                    fill
                    sizes={r.wide ? "100vw" : "(max-width: 768px) 100vw, 50vw"}
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-5">
                  <h2 className="text-[1.25rem] font-semibold tracking-[-0.01em]">
                    {r.title}
                  </h2>
                  <p className="mt-2 max-w-[52ch] text-pretty leading-[1.6] text-fg-muted">
                    {r.body}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>

          {/* Our own map under Finding us (owner, 1 Dec 2026): Google's pin
              sits in the wrong spot, so this shows the real door, where
              Google labels SA Pathology, with Chemist King and the family
              practice beside it. Drawn from OpenStreetMap data (credit is in
              the image). Square on phones, wide from tablet up. Opens the
              practice's Google listing for directions. */}
          <figure className="mt-8">
            <a
              href={clinic.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative -mx-6 block overflow-hidden md:mx-0 md:rounded-[var(--radius-lg)] md:border md:border-[var(--card-border)]"
            >
              <picture>
                <source
                  media="(min-width: 768px)"
                  type="image/avif"
                  srcSet={[800, 1280, 1920, 2560].map((w) => `/img/map/finding-us-wide-${w}.avif ${w}w`).join(", ")}
                  sizes="(min-width: 1280px) 1200px, 100vw"
                />
                <source
                  media="(min-width: 768px)"
                  type="image/webp"
                  srcSet={[800, 1280, 1920, 2560].map((w) => `/img/map/finding-us-wide-${w}.webp ${w}w`).join(", ")}
                  sizes="(min-width: 1280px) 1200px, 100vw"
                />
                <source
                  type="image/avif"
                  srcSet={[640, 1000, 1400].map((w) => `/img/map/finding-us-square-${w}.avif ${w}w`).join(", ")}
                  sizes="100vw"
                />
                <img
                  src="/img/map/finding-us-square-1000.webp"
                  srcSet={[640, 1000, 1400].map((w) => `/img/map/finding-us-square-${w}.webp ${w}w`).join(", ")}
                  sizes="100vw"
                  alt={`Map: Recover Radiology at ${clinic.address.line1}, ${clinic.address.suburb}, near the corner of Main South Road and Doctors Road. Chemist King is in the same building and Morphett Vale Family Practice is next door, with parking off Doctors Road.`}
                  width={1000}
                  height={1000}
                  loading="lazy"
                  decoding="async"
                  className="block aspect-square h-auto w-full md:aspect-[16/10]"
                />
              </picture>
              <span className="absolute bottom-4 left-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-4 text-[0.95rem] font-semibold text-accent shadow-[0_2px_10px_rgb(0_0_0/0.15)] group-hover:underline">
                Get directions <span aria-hidden>&rarr;</span>
              </span>
            </a>
          </figure>
        </Section>

        <Section>
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
            <div>
              <h2 className="text-[clamp(1.7rem,3.6vw,2.4rem)] font-semibold tracking-[-0.02em]">
                Getting here
              </h2>
              <address className="mt-6 not-italic">
                <p className="text-[1.15rem] font-medium leading-[1.45] text-fg">
                  {clinic.address.line1}
                  <br />
                  {clinic.address.suburb} {clinic.address.state}{" "}
                  {clinic.address.postcode}
                </p>
              </address>
              <p className="tabular mt-4 text-[1rem] text-fg-muted">
                {clinic.hours.dayRange}
                <br />
                {clinic.hours.timeRange}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <CallButton />
                <ButtonLink href="/contact" size="lg" variant="ghost">
                  Contact and map
                </ButtonLink>
              </div>
            </div>

            <div>
              <h2 className="text-[0.95rem] font-semibold tracking-[0.01em] text-fg-subtle">
                Before your visit
              </h2>
              <ul className="mt-5 space-y-3">
                {[
                  ["Preparing for your scan", "/patient-information"],
                  ["What it will cost", "/billing"],
                  ["Our services", "/ultrasound"],
                ].map(([label, href]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="group flex min-h-[52px] items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--card-border)] px-5 transition-colors hover:border-accent"
                    >
                      <span className="font-medium">{label}</span>
                      <span
                        aria-hidden
                        className="text-accent transition-transform group-hover:translate-x-1"
                      >
                        &rarr;
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>
      </main>
      <SiteFooter />
      <BookingBar />
    </>
  );
}
