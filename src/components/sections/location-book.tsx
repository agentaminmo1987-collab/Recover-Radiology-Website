import { clinic } from "@/lib/clinic";
import { FindingUsMap } from "@/components/sections/finding-us-map";
import { Section, H2, ButtonLink, Card , CallButton} from "@/components/ui";

/**
 * Location and booking, the last two sections of the scroll (§6 items 8 and 9).
 *
 * By this point in the 3D narrative the volume has fully resolved, so the
 * booking CTA sits in visual calm. Nothing here competes with it: no motion,
 * no secondary offers, one clear action plus the practical detail someone needs
 * to actually turn up.
 *
 * The map is a static link rather than an embedded iframe. An embed costs
 * roughly 900KB of third-party JS, sets cookies before consent, and would blow
 * the §4.5 budget for a feature most people use once.
 */
// The practice's own Google Business Profile, not a pin at coordinates.
// Single source in clinic.ts so the two call sites cannot drift apart.
const mapHref = clinic.mapsUrl;

export function LocationBook() {
  return (
    <Section id="book">
      <div className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <div>
          <H2 className="max-w-[14ch]">Ready when you are</H2>
          <p className="mt-6 max-w-[48ch] text-pretty text-[1.1rem] leading-[1.55] text-fg-muted">
            Call to book any scan. Booking gives you the shortest wait, and we
            accept X-ray walk-ins during business hours.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Same pair as every other page: Book a scan first, Call beside
                it (owner, 30 Nov 2026: no "Send an enquiry" CTAs). */}
            <ButtonLink href="/contact" size="lg" echo>
              Book a scan
            </ButtonLink>
            <CallButton variant="ghost" />
          </div>

          <p className="tabular mt-6 text-[0.95rem] text-fg-subtle">
            {clinic.hours.dayRange}
            <br />
            {clinic.hours.timeRange}
          </p>
        </div>

        <Card>
          <address className="not-italic">
            <p className="text-[1.15rem] font-medium leading-[1.45] text-fg">
              {clinic.address.line1}
              <br />
              {clinic.address.suburb} {clinic.address.state}{" "}
              {clinic.address.postcode}
            </p>
          </address>

          {/* Phones: labels in a fixed column, values left-aligned beside them,
              so a wrapped value (hours) lines up instead of ragging right
              (owner, 30 Nov 2026). Desktop keeps the split rows. */}
          <dl className="mt-8 space-y-4 border-t border-[var(--card-border)] pt-6">
            <div className="flex justify-between gap-6 max-sm:grid max-sm:grid-cols-[5.5rem_1fr] max-sm:items-baseline max-sm:gap-4">
              <dt className="text-[0.95rem] text-fg-subtle">Hours</dt>
              <dd className="tabular text-right max-sm:text-left text-[0.95rem] text-fg">
                {clinic.hours.dayRange}
                <br />
                {clinic.hours.timeRange}
              </dd>
            </div>
            <div className="flex justify-between gap-6 max-sm:grid max-sm:grid-cols-[5.5rem_1fr] max-sm:items-baseline max-sm:gap-4">
              <dt className="text-[0.95rem] text-fg-subtle">Phone</dt>
              <dd className="tabular text-right max-sm:text-left text-[0.95rem]">
                <a href={clinic.phone.href} className="inline-flex min-h-[44px] items-center text-accent hover:underline">
                  {clinic.phone.display}
                </a>
              </dd>
            </div>
            <div className="flex justify-between gap-6 max-sm:grid max-sm:grid-cols-[5.5rem_1fr] max-sm:items-baseline max-sm:gap-4">
              <dt className="text-[0.95rem] text-fg-subtle">Fax</dt>
              <dd className="tabular text-right max-sm:text-left text-[0.95rem] text-fg">
                {clinic.fax.display}
              </dd>
            </div>
            <div className="flex justify-between gap-6 max-sm:grid max-sm:grid-cols-[5.5rem_1fr] max-sm:items-baseline max-sm:gap-4">
              <dt className="text-[0.95rem] text-fg-subtle">Email</dt>
              <dd className="min-w-0 text-right max-sm:text-left text-[0.95rem]">
                <a href={clinic.email.href} className="py-0.5 text-accent hover:underline sm:inline-flex sm:min-h-[44px] sm:items-center sm:py-0">
                  {/* Wraps after the @ on a phone, never mid-word. */}
                  {clinic.email.display.split("@")[0]}@<wbr />
                  {clinic.email.display.split("@")[1]}
                </a>
              </dd>
            </div>
            <div className="flex justify-between gap-6 max-sm:grid max-sm:grid-cols-[5.5rem_1fr] max-sm:items-baseline max-sm:gap-4">
              <dt className="text-[0.95rem] text-fg-subtle">Serving</dt>
              <dd className="text-right max-sm:text-left text-[0.95rem] text-fg">
                {clinic.serviceArea}
              </dd>
            </div>
          </dl>

          <a
            href={mapHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex min-h-[44px] items-center gap-2 font-semibold text-accent hover:underline"
          >
            Open in Maps
            <span aria-hidden>&rarr;</span>
          </a>
        </Card>
      </div>

      {/* Our own map, phones and desktop (owner, 1 Dec 2026). */}
      <FindingUsMap className="mt-12" />
    </Section>
  );
}
