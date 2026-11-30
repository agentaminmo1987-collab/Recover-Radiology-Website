/**
 * Full width photo blocks on the home page (owner, 30 Nov 2026): edge to edge,
 * no fade, no caption. Responsive AVIF with WebP fallback, lazy loaded because
 * they sit below the fold.
 *
 * - The front desk, between the trust tiles and Our Services.
 * - The clinic frontage, just before the contact card.
 *
 * Every other page uses the same band (owner, 1 Dec 2026): photos run edge to
 * edge between sections, never as boxed blocks beside the text.
 */
const WIDTHS = [640, 1024, 1600, 2560];

export function PhotoBand({
  name,
  label,
  alt,
  height,
  widths = WIDTHS,
  priority = false,
  className = "",
}: {
  name: string;
  /** Names the band as a landmark; leave out inside a figure. */
  label?: string;
  alt: string;
  /** Height of the 1600px file, so the browser reserves the right space. */
  height: number;
  /** The widths that exist on disk for this photo. */
  widths?: number[];
  /** First thing on the page: load straight away. */
  priority?: boolean;
  className?: string;
}) {
  const src = (ext: string) =>
    widths.map((w) => `/img/clinic/${name}-${w}.${ext} ${w}w`).join(", ");
  return (
    <div role={label ? "region" : undefined} aria-label={label} className={`relative ${className}`}>
      <picture>
        <source type="image/avif" srcSet={src("avif")} sizes="100vw" />
        <source type="image/webp" srcSet={src("webp")} sizes="100vw" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/img/clinic/${name}-1600.webp`}
          alt={alt}
          width={1600}
          height={height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          className="block aspect-[4/3] h-auto w-full object-cover sm:aspect-[21/8]"
        />
      </picture>
    </div>
  );
}

export function ReceptionPhoto() {
  return (
    <PhotoBand
      name="reception-team"
      label="Our reception"
      alt="Reception staff at Recover Radiology greeting a patient at the front desk"
      height={1067}
      className="mt-[var(--rr-space-lg)]"
    />
  );
}

export function ClinicPhoto() {
  return (
    <PhotoBand
      name="exterior"
      label="Our clinic"
      alt="Recover Radiology street frontage, with X-ray, CT scan, ultrasound and interventional signage above the entrance"
      height={1073}
    />
  );
}

/** The logo on the clinic's glass door, after the partners (owner, 30 Nov
 *  2026; phones first, then desktop too). */
export function DoorLogoPhoto() {
  return (
    <PhotoBand
      name="signage"
      label="Our door"
      alt="The Recover Radiology logo on the clinic's glass door"
      height={1067}
    />
  );
}
