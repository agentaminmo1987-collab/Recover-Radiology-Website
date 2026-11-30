import Link from "next/link";
import { REPORT_TURNAROUND, SAME_DAY, clinic } from "@/lib/clinic";

/**
 * Trust band. Every item here is substantiable from the verified fact set.
 *
 * This is where a normal service site would put testimonials or a review
 * carousel. AHPRA section 133 prohibits that for a regulated health service,
 * so the band carries measured fact instead. See DESIGN-DECISIONS.md.
 *
 * ONE CONTINUOUS SURFACE (owner, 30 Nov 2026). No rules above, below or
 * between the tiles; the band sits on the same background as the page.
 *
 * EACH TILE IS ONE WHOLE LINK (owner, 30 Nov 2026). There is no separate
 * "What is covered" line any more: the whole cell is the target, a small arrow
 * beside the title says so, and on hover the tile lifts onto a card. The
 * destination is still announced to screen readers via `more`.
 *
 * The highlight is scroll-linked, not time-based. See `.trust-item` in
 * globals.css for why that distinction matters here.
 */
/**
 * Phones read the band as one column in the owner's order (30 Nov 2026):
 * bulk billed, same day, reports, then the area. Tablet and desktop keep the
 * original order, so `mobileOrder` resets at sm.
 */
const facts: {
  value: string;
  mobileOrder: string;
  href: string;
  label: string;
  /** Screen readers only: where the tile goes. */
  more: string;
}[] = [
  {
    value: "Bulk billed",
    mobileOrder: "order-1",
    href: "/billing",
    // The exceptions (obstetric, some interventional) are listed on /billing,
    // one tap away. "A few exceptions" keeps the short line honest.
    label: "No gap fee on most scans. A few exceptions apply.",
    more: "What is covered",
  },
  {
    value: "Fast reports",
    mobileOrder: "order-3",
    href: "/ultrasound",
    label: `To your referring doctor within ${REPORT_TURNAROUND}.`,
    more: "About ultrasound",
  },
  {
    // Same day applies across the services, not just X-ray. Walk-ins stay
    // because they are the one case where you do not need to ring first.
    value: SAME_DAY.claim,
    mobileOrder: "order-2",
    href: "/contact",
    label: "Available. X-ray walk-ins welcome.",
    more: "Call or book",
  },
  {
    value: "Locally owned",
    mobileOrder: "order-4",
    href: "/contact",
    label: `Southern Adelaide. ${clinic.address.line1}, ${clinic.address.suburb}.`,
    more: "Find us",
  },
];

export function TrustBand() {
  return (
    <section aria-labelledby="trust-heading" className="relative">
      {/* Scrim only, no fill. Enough to hold contrast, light enough that the
          reconstruction reads through it. */}
      <div
        aria-hidden
        className="absolute inset-0 backdrop-blur-[3px]"
        style={{
          background: "color-mix(in srgb, var(--surface) 46%, transparent)",
        }}
      />

      <div className="relative mx-auto w-full max-w-[1180px] px-6 py-[var(--rr-space-lg)] md:px-10">
        <h2 id="trust-heading" className="sr-only">
          Why patients are referred here
        </h2>

        {/* The negative margin lines the tile text up with the page edge while
            the hover card still has room around it. */}
        <ul className="-mx-4 grid grid-cols-1 gap-1 sm:-mx-5 sm:grid-cols-2 sm:gap-2 lg:grid-cols-4">
          {facts.map((f, i) => (
            <li
              key={f.value}
              // --i drives the stagger. Each item's scroll range starts a
              // little later than the one before it, so the highlight travels
              // across the row as the band comes up the screen.
              style={{ "--i": i } as React.CSSProperties}
              className={`trust-item group relative ${f.mobileOrder} sm:order-none`}
            >
              <Link
                href={f.href}
                className="block h-full rounded-[var(--radius-lg)] border border-transparent px-4 py-5 transition-[background-color,border-color,box-shadow] duration-[var(--rr-dur-base)] ease-[var(--rr-ease)] hover:border-[var(--card-border)] hover:bg-[var(--card-bg)] hover:shadow-[0_8px_24px_-14px_rgb(0_0_0/0.18)] focus-visible:border-[var(--card-border)] focus-visible:bg-[var(--card-bg)] sm:px-5 lg:px-3"
              >
                {/* Four across from lg: a touch smaller there so "Same day appointments"
                    stays on one line like the others (owner, 1 Dec 2026). */}
                <p className="tabular trust-item__value flex items-baseline justify-between gap-3 text-[1.35rem] font-medium leading-[1.15] md:text-[1.5rem] lg:gap-2 lg:text-[1.08rem] xl:text-[1.3rem]">
                  {f.value}
                  <span
                    aria-hidden
                    className="trust-item__arrow text-[1.05rem] text-accent"
                  >
                    &rarr;
                  </span>
                </p>

                {/* The rule is the highlight. It wipes in from the left as the
                    item enters, then stays. */}
                <span aria-hidden className="trust-item__rule mt-2.5 block h-px w-full" />

                <p className="mt-2.5 text-pretty text-[0.92rem] leading-[1.5] text-fg-muted">
                  {f.label}
                </p>
                <span className="sr-only">. {f.more}</span>
              </Link>
            </li>
          ))}
        </ul>

      </div>
    </section>
  );
}
