import { MarqueeTouch } from "@/components/marquee-touch";
/**
 * Our partners, as a slow drifting row of logos at the foot of the Referrers
 * page and the home page, under the contact card (owner, 30 Nov 2026). The practice's major vendors.
 *
 * LOGOS. Official files, not redrawn: Philips, Canon and Bayer from Wikimedia
 * Commons (the companies' published marks), Intelerad and Kestral from the
 * companies' own websites, and the Medicare Urgent Care Clinic mark from the
 * Department of Health's Medicare UCC page. Kestral makes Karisma, the
 * practice's RIS; there is no separate Karisma mark on their site. Stored in
 * public/img/partners.
 *
 * Full colour (owner, 30 Nov 2026): partner marks keep their own brand
 * colours, which the house no-red rule does not override.
 *
 * Lumicare (probe high-level disinfection) added 30 Nov 2026: their own
 * wordmark from lumicare.one, which they publish white only; recoloured to a
 * single dark tone here so it shows on the white card. Same mark, one colour.
 *
 * Same CSS-only loop as the reviews row: printed twice and slid by half its
 * width; pauses on hover and focus; stands still under reduced motion.
 */
const partners = [
  { name: "Philips", logo: "/img/partners/philips.svg", h: "h-6" },
  { name: "Canon", logo: "/img/partners/canon.svg", h: "h-6" },
  { name: "Bayer", logo: "/img/partners/bayer.svg", h: "h-14" },
  { name: "Kestral, makers of Karisma", logo: "/img/partners/kestral.svg", h: "h-7" },
  { name: "Intelerad", logo: "/img/partners/intelerad.svg", h: "h-6" },
  { name: "Medicare Urgent Care Clinic", logo: "/img/partners/medicare-ucc.png", h: "h-10" },
  // Lumicare, the probe high-level disinfection provider (owner, 30 Nov 2026).
  { name: "Lumicare", logo: "/img/partners/lumicare.png", h: "h-5" },
];

export function PartnersStrip() {
  // Enough copies that one half is always wider than the viewport.
  const half = [...partners, ...partners, ...partners];
  return (
    <section aria-labelledby="partners-heading" className="py-[var(--rr-space-xl)]">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <h2
          id="partners-heading"
          className="text-[0.8rem] font-semibold tracking-[0.01em] text-fg-subtle"
        >
          Our partners
        </h2>
      </div>
      <MarqueeTouch />
      <div className="rr-reviews mt-6 overflow-hidden" tabIndex={-1}>
        <ul className="rr-reviews__track flex w-max items-center gap-4 px-4">
          {[...half, ...half].map((p, i) => (
            <li
              key={`${p.name}-${i}`}
              // Only the first set is read out; the rest exist to fill the loop.
              aria-hidden={i >= partners.length || undefined}
              className="flex h-24 w-[12.5rem] shrink-0 items-center justify-center rounded-[var(--radius-lg)] border border-[var(--card-border)] bg-[var(--card-bg)] px-7"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.logo}
                alt={i < partners.length ? p.name : ""}
                decoding="async"
                className={`${p.h} w-auto max-w-full object-contain`}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
