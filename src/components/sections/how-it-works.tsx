import { REPORT_TURNAROUND } from "@/lib/clinic";
import { Section, SectionLabel, H2 } from "@/components/ui";

/**
 * Four steps, referral to report. Reduces uncertainty for a first-time patient,
 * which is the whole job of this section. Rendered as an ordered list so the
 * sequence survives screen readers and a JS-off render.
 */
const steps = [
  {
    n: "01",
    title: "Get a referral",
    body: "Your GP or specialist writes a referral for the scan they need. Bring it with you, or ask them to send it ahead.",
  },
  {
    n: "02",
    title: "Book your scan",
    // Owner's wording, 30 Nov 2026.
    body: "Call us to book. Same day appointments available.",
  },
  {
    n: "03",
    title: "Come in for your scan",
    // Owner's wording, 30 Nov 2026 (was "most ultrasound ... inside 30 minutes").
    body: "Follow any preparation on your service page. Most scans are completed within 20 minutes.",
  },
  {
    n: "04",
    title: "Your doctor gets the report",
    body: `A radiologist reports your images and sends the result to your referring doctor, within ${REPORT_TURNAROUND}. Your doctor will then discuss your results with you.`,
  },
];

export function HowItWorks() {
  return (
    <Section id="how-it-works">
      {/* Micro title (owner, 1 Dec 2026). */}
      <SectionLabel>Process</SectionLabel>
      <H2 className="mt-4 max-w-[16ch]">From referral to result</H2>

      {/* PHONES: a vertical timeline (owner, 30 Nov 2026). Each step has a
          numbered node joined to the next by a line. As the page scrolls, the
          line fills down, each node turns green as it reaches the middle of
          the screen, and its text slides in. Scroll-driven CSS only, see
          `.rr-step` in globals.css; without support, or under reduced motion,
          the finished timeline shows still.
          TABLET: two columns with the number above.
          DESKTOP: the same idea laid across (owner, 30 Nov 2026). Numbered
          nodes in a row joined by a line that fills left to right as the
          section scrolls up, each node turning green and its text rising in
          turn. See `.rr-hstep` in globals.css. */}
      <ol className="rr-hsteps mt-12 grid gap-9 pl-14 md:mt-14 md:grid-cols-2 md:gap-10 md:pl-0 lg:grid-cols-4 lg:gap-8">
        {steps.map((s, i) => (
          <li
            key={s.n}
            style={{ "--i": i } as React.CSSProperties}
            className="rr-step relative"
          >
            <span aria-hidden className="rr-step__node md:hidden">
              {i + 1}
            </span>
            {i < steps.length - 1 && (
              <span aria-hidden className="rr-step__seg md:hidden">
                <span className="rr-step__fill" />
              </span>
            )}

            {/* Desktop node and the line to the next one. */}
            <span aria-hidden className="rr-hstep__node">
              {i + 1}
            </span>
            {i < steps.length - 1 && (
              <span aria-hidden className="rr-hstep__seg">
                <span className="rr-hstep__fill" />
              </span>
            )}

            <span
              aria-hidden
              className="tabular hidden text-[0.8rem] font-medium tracking-[0.14em] text-accent md:block lg:hidden"
            >
              {s.n}
            </span>
            <span className="mt-4 hidden h-px w-full bg-[var(--card-border)] md:block lg:hidden" aria-hidden />
            <div className="rr-step__text rr-hstep__text">
              <h3 className="pt-1.5 text-[1.2rem] font-semibold tracking-[-0.01em] md:mt-5 md:pt-0 lg:mt-6">
                {s.title}
              </h3>
              <p className="mt-2 text-pretty text-[0.99rem] leading-[1.6] text-fg-muted md:mt-3">
                {s.body}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
