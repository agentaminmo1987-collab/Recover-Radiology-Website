/**
 * Full width photo blocks on the home page (owner, 30 Nov 2026): edge to edge,
 * no fade, no caption. Responsive AVIF with WebP fallback, lazy loaded because
 * they sit below the fold.
 *
 * - The front desk, between the trust tiles and Our Services.
 * - The clinic frontage, just before the contact card.
 */
const WIDTHS = [640, 1024, 1600, 2560];

function FullWidthPhoto({
  name,
  label,
  alt,
  height,
  className = "",
}: {
  name: string;
  label: string;
  alt: string;
  /** Height of the 1600px file, so the browser reserves the right space. */
  height: number;
  className?: string;
}) {
  const src = (ext: string) =>
    WIDTHS.map((w) => `/img/clinic/${name}-${w}.${ext} ${w}w`).join(", ");
  return (
    <section aria-label={label} className={`relative ${className}`}>
      <picture>
        <source type="image/avif" srcSet={src("avif")} sizes="100vw" />
        <source type="image/webp" srcSet={src("webp")} sizes="100vw" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/img/clinic/${name}-1600.webp`}
          alt={alt}
          width={1600}
          height={height}
          loading="lazy"
          decoding="async"
          className="block aspect-[4/3] h-auto w-full object-cover sm:aspect-[21/8]"
        />
      </picture>
    </section>
  );
}

export function ReceptionPhoto() {
  return (
    <FullWidthPhoto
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
    <FullWidthPhoto
      name="exterior"
      label="Our clinic"
      alt="Recover Radiology street frontage, with X-ray, CT scan, ultrasound and interventional signage above the entrance"
      height={1073}
    />
  );
}

/** The logo on the clinic door, phones only, after the partners (owner, 30
 *  Nov 2026). */
export function DoorLogoPhoto() {
  return (
    <FullWidthPhoto
      name="signage"
      label="Our door"
      alt="The Recover Radiology logo on the clinic's glass door"
      height={1067}
      className="sm:hidden"
    />
  );
}
