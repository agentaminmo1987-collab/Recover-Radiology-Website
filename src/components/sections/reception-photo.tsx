/**
 * The front desk, as a full width block between the trust tiles and Our
 * Services (owner, 30 Nov 2026): edge to edge, no fade, no caption.
 * Responsive AVIF with WebP fallback, lazy loaded because it sits below the
 * fold.
 */
const WIDTHS = [640, 1024, 1600, 2560];
const src = (ext: string) =>
  WIDTHS.map((w) => `/img/clinic/reception-team-${w}.${ext} ${w}w`).join(", ");

export function ReceptionPhoto() {
  return (
    <section aria-label="Our reception" className="relative mt-[var(--rr-space-lg)]">
      <picture>
        <source type="image/avif" srcSet={src("avif")} sizes="100vw" />
        <source type="image/webp" srcSet={src("webp")} sizes="100vw" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/img/clinic/reception-team-1600.webp"
          alt="Reception staff at Recover Radiology greeting a patient at the front desk"
          width={1600}
          height={1067}
          loading="lazy"
          decoding="async"
          className="block aspect-[4/3] h-auto w-full object-cover sm:aspect-[21/8]"
        />
      </picture>
    </section>
  );
}
