import { clinic } from "@/lib/clinic";
import { Section, SectionLabel } from "@/components/ui";
import { EnquiryForm } from "@/components/enquiry-form";

/**
 * Phones: the booking journey, already open, straight after the hero (owner,
 * 1 Dec 2026). Scrolling down from the landing view lands on the first
 * question, so booking is the next thing on the page rather than a link away.
 * Anyone not ready simply scrolls past it. Tablet and desktop keep the hero's
 * Book a scan button and the /contact page.
 */
export function HomeBooking() {
  return (
    <Section id="book-now" className="sm:hidden">
      <SectionLabel>Book a scan</SectionLabel>
      <h2 className="mt-4 text-balance text-[clamp(1.8rem,7vw,2.4rem)] font-semibold leading-[1.1] tracking-[-0.02em]">
        Book your scan
      </h2>
      <p className="mt-4 text-pretty leading-[1.6] text-fg-muted">
        Five quick steps, or call{" "}
        <a href={clinic.phone.href} className="tabular font-medium text-accent hover:underline">
          {clinic.phone.display}
        </a>
        .
      </p>
      <div className="mt-8">
        <EnquiryForm />
      </div>
    </Section>
  );
}
