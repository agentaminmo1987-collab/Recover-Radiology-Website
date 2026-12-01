import { clinic } from "@/lib/clinic";

/**
 * Our own map of the clinic (owner, 1 Dec 2026). Google's pin sits in the
 * wrong spot, so this shows the real door, where Google labels SA Pathology,
 * with Chemist King and Morphett Vale Family Practice beside it. Drawn from
 * OpenStreetMap data (credit is in the image); source in
 * scripts/finding-us-map. Square on phones, wide from tablet up. Opens the
 * practice's Google listing for directions.
 *
 * Used on Our clinic (Finding us), the home page (Ready when you are), About
 * and Referrers.
 */
const WIDE = [800, 1280, 1920, 2560];
const SQUARE = [640, 1000, 1400];
const set = (name: string, widths: number[], ext: string) =>
  widths.map((w) => `/img/map/finding-us-${name}-${w}.${ext} ${w}w`).join(", ");

export function FindingUsMap({
  className = "",
  bleed = true,
}: {
  className?: string;
  /** Edge to edge on phones (the page gutter is 1.5rem). */
  bleed?: boolean;
}) {
  return (
    <figure className={className}>
      <a
        href={clinic.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`group relative block overflow-hidden ${
          bleed
            ? "-mx-6 md:mx-0 md:rounded-[var(--radius-lg)] md:border"
            : "rounded-[var(--radius-lg)] border"
        } border-[var(--card-border)]`}
      >
        <picture>
          <source media="(min-width: 768px)" type="image/avif" srcSet={set("wide", WIDE, "avif")} sizes="(min-width: 1280px) 1200px, 100vw" />
          <source media="(min-width: 768px)" type="image/webp" srcSet={set("wide", WIDE, "webp")} sizes="(min-width: 1280px) 1200px, 100vw" />
          <source type="image/avif" srcSet={set("square", SQUARE, "avif")} sizes="100vw" />
          <img
            src="/img/map/finding-us-square-1000.webp"
            srcSet={set("square", SQUARE, "webp")}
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
  );
}
