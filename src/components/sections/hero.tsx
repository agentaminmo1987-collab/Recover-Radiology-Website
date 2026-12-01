import { clinic } from "@/lib/clinic";
import { ButtonLink , CallButton} from "@/components/ui";
import { GoogleRatingBadge } from "@/components/sections/google-reviews";
import { HeroLogo } from "@/components/hero-logo";
import { HeroVideo } from "@/components/hero-video";
import Link from "next/link";
import { HeroSkip } from "@/components/hero-skip";
import { HeroTicker } from "@/components/hero-ticker";

/**
 * Hero.
 *
 * A rendered loop of the scan forming sits behind everything, with the poster
 * image carrying first paint so the video is never in the way.
 *
 * The copy sits in a capped column over a scrim, deliberately narrower than the
 * viewport. Text over moving imagery has to hold at its WORST pixel, not its
 * average, and the only reliable way to guarantee that is to keep the copy off
 * the bright part of the frame entirely rather than trusting a wash to save it.
 */
export function Hero() {
  return (
    // min-height subtracts the fixed booking bar on mobile. Without that the
    // hero claims the full viewport, the bar then covers its last 73px, and the
    // primary CTA is pushed past the fold on a phone.
    <section className="relative flex min-h-[calc(min(100svh,54rem)-73px)] items-center overflow-hidden sm:min-h-[min(100svh,54rem)]">
      <HeroVideo
        src="/video/ct-forming.mp4"
        poster="/img/poster/ct-forming-1600.avif"
        className="-z-10"
      />

      {/* Two scrims, because the copy column changes shape at the breakpoint.
          Text contrast over it is measured, not assumed: see PERF.md. */}

      {/* NARROW, below 1280. The copy column is capped at 36rem but the viewport
          is narrower than that plus the release, so the text runs to the edge of
          the measure. The old gradient had dropped to 32% by two thirds across,
          which put the last third of every line over bare video: measured 1.17
          against a 4.5 requirement at 390px. It held on desktop only because
          there the column ends long before the release begins.

          This one stays up across the whole measure and lets go at the very
          edge, where there is no text.

          The boundary is 1280, not 1024. At exactly 1024 the column still runs
          to 59% of the viewport, which is past where the wide scrim starts
          releasing: measured 3.82 there. */}
      <div
        aria-hidden
        className="absolute inset-0 z-0 xl:hidden"
        style={{
          background:
            "linear-gradient(to right, color-mix(in srgb, var(--surface) 82%, transparent) 0%, color-mix(in srgb, var(--surface) 80%, transparent) 70%, color-mix(in srgb, var(--surface) 70%, transparent) 88%, color-mix(in srgb, var(--surface) 45%, transparent) 100%)",
        }}
      />

      {/* WIDE, 1280 and up. Releases before the centre so the animation is never
          veiled where it actually reads, which is the whole point of the video.
          The column stops at 36rem here, so the release happens in empty space. */}
      <div
        aria-hidden
        className="absolute inset-0 z-0 hidden xl:block"
        style={{
          background:
            "linear-gradient(to right, color-mix(in srgb, var(--surface) 78%, transparent) 0%, color-mix(in srgb, var(--surface) 76%, transparent) 42%, color-mix(in srgb, var(--surface) 64%, transparent) 54%, color-mix(in srgb, var(--surface) 26%, transparent) 66%, transparent 80%)",
        }}
      />
      {/* Soft lift at the base so the section hands over to the trust band
          rather than ending on a hard edge. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 z-0 h-32"
        style={{
          background:
            "linear-gradient(to bottom, transparent, color-mix(in srgb, var(--surface) 92%, transparent))",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1180px] px-6 py-7 max-sm:pb-10 [@media(max-height:620px)]:py-4 sm:py-10 md:px-10 md:py-[var(--rr-space-2xl)]">
        {/* Entrance: the video plays alone for a moment, then each block fades
            up in turn (owner, 30 Nov 2026). Touch, scroll or a key shows it
            all at once (HeroSkip). See .rr-hero-in in globals.css. */}
        <HeroSkip />
        {/* Wider from lg so the longer title (owner, 30 Nov 2026) sits on three
            lines, not four. */}
        <div className="max-w-[36rem] lg:max-w-[46rem]">
          <div className="rr-hero-in" style={{ "--d": 0 } as React.CSSProperties}>
            <HeroLogo />
          </div>

          <h1 style={{ "--d": 1 } as React.CSSProperties} className="rr-hero-in mt-6 text-balance [@media(max-height:620px)]:mt-4 md:mt-9 text-[clamp(2rem,7.4vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.03em]">
            {clinic.heroTitle}
          </h1>

          {/* Phones only for now (owner, 30 Nov 2026: mobile first, leave
              desktop; "strip back the text, just list the services"). Bulk
              billing and same day sit in the trust band straight below. */}
          {/* Each service is a link to its page; on hover it grows a little,
              goes bolder and turns green (owner, 30 Nov 2026). All sizes. */}
          {/* Split-flap board: services (as links), then bulk billing, then
              same day appointments (owner, 30 Nov 2026). See HeroTicker. */}
          <HeroTicker
            style={{ "--d": 2 } as React.CSSProperties}
            className="rr-hero-in mt-5 text-[clamp(0.8rem,4vw,1.05rem)] font-medium text-fg-muted md:mt-7 md:text-[1.25rem]"
          />
          {/* Opening hours, fixed under the rotating line, phones and desktop
              (owner, 30 Nov 2026). Replaces the desktop "Most services are
              bulk billed..." sentence, which the owner removed. */}
          <p
            style={{ "--d": 2 } as React.CSSProperties}
            className="rr-hero-in mt-1 text-[clamp(0.8rem,3.8vw,1rem)] font-semibold text-fg-muted max-sm:mt-3 md:mt-2 md:text-[1.1rem]"
          >
            Open {clinic.hours.display}
          </p>
          {/* Where we are, under the hours, phones and desktop (owner, 1 Dec
              2026). Opens the practice's own Google Maps listing. */}
          <a
            href={clinic.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ "--d": 2 } as React.CSSProperties}
            className="rr-hero-in mt-1 inline-flex items-start gap-1.5 max-sm:mt-2.5 max-sm:leading-[1.45] text-[clamp(0.8rem,3.8vw,1rem)] font-medium text-fg-muted hover:text-accent hover:underline md:mt-2 md:text-[1.05rem]"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="mt-[0.2em] h-[1em] w-[1em] shrink-0 text-accent" fill="currentColor">
              <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
            </svg>
            <span>
              {clinic.address.line1}, {clinic.address.suburb}
              {/* Own line on phones, so it never breaks mid-phrase. */}
              <span className="max-sm:hidden">, </span>
              <span className="max-sm:block max-sm:[&::first-letter]:uppercase">{clinic.address.landmark}</span>
            </span>
          </a>

          {/* Tablet and desktop only: on phones the fixed BookingBar already
              carries Call and Book, so repeating them here doubled up. */}
          <div style={{ "--d": 3 } as React.CSSProperties} className="rr-hero-in mt-7 hidden gap-3 [@media(max-height:620px)]:mt-5 sm:flex sm:flex-row sm:items-center md:mt-10">
            {/* Jumps to the open booking form just below (owner, 1 Dec 2026). */}
            <ButtonLink href="#book-now" size="lg" echo>
              Book a scan
            </ButtonLink>
            {/* No call button on desktop (owner, 30 Nov 2026): a computer cannot
                dial. Tablets keep it. */}
            <CallButton variant="ghost" className="lg:hidden" />
          </div>

          {/* The "Or call" number line was removed (owner, 30 Nov 2026): no
              phone number in the hero. Phones have it in the booking bar. */}

          <div style={{ "--d": 4 } as React.CSSProperties} className="rr-hero-in hidden sm:block">
            <GoogleRatingBadge flyStars className="mt-5 md:mt-6" />
          </div>

          {/* Phones: the rating, smaller, in the flow straight under the
              address. It used to be pinned to the hero's bottom left corner
              (owner, 30 Nov 2026), but once the address line was added it
              landed on top of the address (owner, 1 Dec 2026). The scale
              sits on the outer wrapper, the entrance animation on the inner
              one, so one cannot undo the other. */}
          <div className="mt-8 origin-top-left scale-[0.82] sm:hidden">
            <div style={{ "--d": 3 } as React.CSSProperties} className="rr-hero-in">
              <GoogleRatingBadge flyStars />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
