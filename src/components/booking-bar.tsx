import Link from "next/link";
import { clinic } from "@/lib/clinic";

/**
 * Booking is the spine of the site (§6), so the affordance is reachable from
 * anywhere. On mobile that is a fixed bottom bar; on desktop the header CTA
 * already persists, so this hides.
 *
 * Server component, no JS. Sits above the safe-area inset so it clears the
 * iOS home indicator.
 */
export function BookingBar({ audience = "patient" }: { audience?: "patient" | "referrer" } = {}) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--nav-border)] bg-[var(--nav-bg)] backdrop-blur-md sm:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="flex items-stretch gap-2 p-3">
        {/* "Call us", not the number (owner, 1 Dec 2026). Tapping dials the
            practice; screen readers still hear the number. */}
        <a
          href={clinic.phone.href}
          data-call-us
          aria-label={`Call us on ${clinic.phone.display}`}
          className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--btn-ghost-border)] font-semibold text-fg"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="h-[1.1em] w-[1.1em] text-accent" fill="currentColor">
            <path d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1l-2.2 2.2Z" />
          </svg>
          Call us
        </a>
        <Link
          href={audience === "referrer" ? "/referrers#enquire" : "/contact"}
          className="flex min-h-[48px] flex-1 items-center justify-center rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] font-semibold text-[var(--btn-primary-text)]"
        >
          {/* Referrers get "Send an enquiry", never "Book a scan" (owner,
              30 Nov 2026), and it opens their own form on Referrers (1 Dec 2026). */}
          {audience === "referrer" ? "Send an enquiry" : "Book a scan"}
        </Link>
      </div>
    </div>
  );
}
