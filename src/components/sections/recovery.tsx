import { clinic } from "@/lib/clinic";
import { Section, ButtonLink } from "@/components/ui";

/**
 * The recovery section, on the home page.
 *
 * Kept to a short summary and one button (owner, 30 Nov 2026). The four
 * situations (WorkCover, sporting injuries, pain that has not settled, car
 * accidents), the specialists and the injections all live on the injury and
 * pain page, so the home page points there rather than repeating them.
 *
 * Quiet in register: facts and plain language, which AHPRA section 133
 * requires anyway.
 */
export function Recovery() {
  return (
    <Section id="recovery">
      <div className="max-w-[46rem]">
        <h2 className="max-w-[16ch] text-balance text-[clamp(1.8rem,3.8vw,2.6rem)] font-semibold leading-[1.1] tracking-[-0.02em]">
          {clinic.tagline}
        </h2>
        <p className="mt-6 max-w-[52ch] text-pretty text-[1.1rem] leading-[1.6] text-fg-muted">
          Work injuries, sporting injuries and pain that has not settled. We
          find out why it hurts, then help settle it, with image guided
          injections on site when they are needed. WorkCover and car accident
          claims are billed directly.
        </p>
        <div className="mt-8">
          <ButtonLink href="/injury-and-pain" size="lg">
            Injury and pain imaging
          </ButtonLink>
        </div>
      </div>
    </Section>
  );
}
