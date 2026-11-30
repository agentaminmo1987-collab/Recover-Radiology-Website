import { clinic } from "@/lib/clinic";

/**
 * Wide photo of the front desk, between the trust tiles and Our Services
 * (owner's request, 30 Nov 2026). Puts real people and the real clinic on
 * the page before the equipment. Responsive AVIF with WebP fallback, lazy
 * loaded because it sits below the fold.
 */
const WIDTHS = [640, 1024, 1600, 2560];
const src = (ext: string) =>
  WIDTHS.map((w) => `/img/clinic/reception-team-${w}.${ext} ${w}w`).join(", ");
const SIZES = "(max-width: 1180px) calc(100vw - 48px), 1100px";

export function ReceptionPhoto() {
  return (
    <section aria-label="Our reception" className="relative">
      <div className="mx-auto w-full max-w-[1180px] px-6 pt-[var(--rr-space-xl)] md:px-10">
        <figure>
          <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--card-border)]">
            <picture>
              <source type="image/avif" srcSet={src("avif")} sizes={SIZES} />
              <source type="image/webp" srcSet={src("webp")} sizes={SIZES} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/img/clinic/reception-team-1600.webp"
                alt="Reception staff at Recover Radiology greeting a patient at the front desk"
                width={1600}
                height={1067}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] h-auto w-full object-cover sm:aspect-[21/9]"
              />
            </picture>
          </div>
          <figcaption className="mt-3 text-[0.85rem] text-fg-subtle">
            Our front desk, {clinic.address.suburb}.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
