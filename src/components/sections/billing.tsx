import Link from "next/link";
import { billing } from "@/lib/clinic";
import { Section, SectionLabel } from "@/components/ui";
import { MedicareCard } from "@/components/medicare-card";

/**
 * Billing, kept deliberately simple on the home page (owner, 30 Nov 2026):
 * one headline, one plain line on what bulk billing means here, and the fee
 * question answered by the clerical team. The situations (concession, DVA,
 * private, work injury, MVA), the exceptions and payment methods all live on
 * the full billing page, one tap away.
 */
export function Billing() {
  return (
    <Section id="billing">
      <div className="grid items-center gap-12 overflow-x-clip lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
      <div className="max-w-[46rem]">
        {/* Micro title (owner, 1 Dec 2026). */}
        <SectionLabel>Cost</SectionLabel>
        <h2 className="mt-4 text-balance text-[clamp(2.1rem,5vw,3.4rem)] font-semibold leading-[1.08] tracking-[-0.025em]">
          {billing.headline}
        </h2>
        <p className="mt-5 text-pretty text-[1.15rem] leading-[1.5] text-fg md:text-[1.3rem]">
          {billing.homeSummary}
        </p>
        <p className="mt-5 max-w-[52ch] text-pretty leading-[1.6] text-fg-muted">
          {billing.feesNote}
        </p>

        <Link
          href="/billing"
          className="mt-8 inline-flex min-h-[44px] items-center gap-2 font-semibold text-accent hover:underline"
        >
          Full billing detail
          <span aria-hidden>&rarr;</span>
        </Link>
      </div>

      {/* A Medicare card drops in and lands beside the copy (owner, 30 Nov
          2026). Under the copy on phones. */}
      <MedicareCard className="mx-auto lg:mr-6" />
      </div>
    </Section>
  );
}
