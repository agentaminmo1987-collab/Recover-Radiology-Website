import Link from "next/link";
import { clinic } from "@/lib/clinic";
import { Section } from "@/components/ui";

/**
 * About us, under the practice's tagline (owner, 30 Nov 2026). Was the injury
 * and pain summary; now who we are and why we exist. Wording drawn from the
 * current live site (patient centred care, local to Morphett Vale, everything
 * on site, accessible billing and appointments) and the practice's origin in
 * ORIGIN, without the live site's superlatives, which AHPRA section 133 rules
 * out ("unmatched", "expert").
 */
const values = [
  {
    title: "Patient care first",
    body: "Comfort, clear communication and respect at every step, so you feel informed and at ease during your visit.",
  },
  {
    title: "Close to home",
    body: "Ultrasound, CT, X-ray and image guided procedures under one roof in Morphett Vale, so you are not sent across town.",
  },
  {
    title: "Accessible and affordable",
    body: "Most services are bulk billed, and same day appointments are available.",
  },
];

export function Recovery() {
  return (
    <Section id="recovery">
      <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <div className="max-w-[46rem]">
          <h2 className="max-w-[16ch] text-balance text-[clamp(1.8rem,3.8vw,2.6rem)] font-semibold leading-[1.1] tracking-[-0.02em]">
            {/* Owner, 30 Nov 2026 (was the tagline, which still shows in the
                footer and page titles). */}
            Radiology Services
          </h2>
          <p className="mt-6 max-w-[52ch] text-pretty text-[1.1rem] leading-[1.6] text-fg-muted">
            Recover Radiology is a locally owned imaging practice in{" "}
            {clinic.address.suburb}, here for {clinic.serviceArea}. We began by
            providing imaging for the urgent care clinic at Morphett Vale, where the
            patient is with the doctor now and the answer changes what happens
            next. That still sets how we work: clear images, quickly, from
            people who take the time to look after you.
          </p>
        </div>

        <ul className="grid gap-6 self-center">
          {values.map((v) => (
            <li key={v.title} className="border-l-2 border-accent pl-5">
              <h3 className="text-[1.1rem] font-semibold tracking-[-0.01em] text-fg">
                {v.title}
              </h3>
              <p className="mt-1.5 text-pretty text-[0.98rem] leading-[1.55] text-fg-muted">
                {v.body}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* To the About us page, at the foot of the section (owner, 30 Nov
          2026). Same style as "Full billing detail". */}
      <Link
        href="/about"
        className="mt-10 inline-flex min-h-[44px] items-center gap-2 font-semibold text-accent hover:underline"
      >
        About us
        <span aria-hidden>&rarr;</span>
      </Link>
    </Section>
  );
}
