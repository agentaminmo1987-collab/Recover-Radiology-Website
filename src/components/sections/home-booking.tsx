import { clinic } from "@/lib/clinic";
import { Section, SectionLabel } from "@/components/ui";
import { EnquiryForm } from "@/components/enquiry-form";

/**
 * The booking journey, already open, straight after the hero: phones first,
 * then tablet and desktop too (owner, 1 Dec 2026). Scrolling down from the
 * landing view lands on the first question, so booking is the next thing on
 * the page rather than a link away. Anyone not ready simply scrolls past it.
 * The hero's Book a scan button jumps here.
 *
 * Desktop: heading and hours on the left, the form on the right, the same
 * split as the contact page.
 */
export function HomeBooking() {
  return (
    <Section id="book-now" className="scroll-mt-20">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
        <div>
          <SectionLabel>Book a scan</SectionLabel>
          <h2 className="mt-4 text-balance text-[clamp(1.8rem,4vw,2.6rem)] font-semibold leading-[1.1] tracking-[-0.02em]">
            Book your scan
          </h2>
          <p className="mt-4 max-w-[40ch] text-pretty leading-[1.6] text-fg-muted">
            Five quick steps, or call{" "}
            <a href={clinic.phone.href} className="tabular font-medium text-accent hover:underline">
              {clinic.phone.display}
            </a>
            .
          </p>
          <p className="tabular mt-6 hidden text-[0.95rem] text-fg-subtle lg:block">
            {clinic.hours.dayRange}
            <br />
            {clinic.hours.timeRange}
          </p>
        </div>
        <div className="max-w-[44rem]">
          <EnquiryForm />
        </div>
      </div>
    </Section>
  );
}
