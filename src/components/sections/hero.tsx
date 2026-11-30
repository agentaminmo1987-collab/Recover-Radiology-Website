import { clinic, REPORT_TURNAROUND } from "@/lib/clinic";
import { ButtonLink , CallButton} from "@/components/ui";
import { GoogleRatingBadge } from "@/components/sections/google-reviews";
import { HeroLogo } from "@/components/hero-logo";
import { HeroVideo } from "@/components/hero-video";
import Link from "next/link";
import { HeroSkip } from "@/components/hero-skip";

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

      <div className="relative z-10 mx-auto w-full max-w-[1180px] px-6 py-7 max-sm:pb-28 [@media(max-height:620px)]:py-4 sm:py-10 md:px-10 md:py-[var(--rr-space-2xl)]">
        {/* Entrance: the video plays alone for a moment, then each block fades
            up in turn (owner, 30 Nov 2026). Touch, scroll or a key shows it
            all at once (HeroSkip). See .rr-hero-in in globals.css. */}
        <HeroSkip />
        <div className="max-w-[36rem]">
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
          <ul style={{ "--d": 2 } as React.CSSProperties} className="rr-hero-in mt-5 flex flex-nowrap items-center gap-x-1.5 whitespace-nowrap text-[clamp(0.8rem,4vw,1.05rem)] font-medium text-fg-muted sm:gap-x-2.5 md:mt-7 md:text-[1.25rem]">
            {[
              { name: "Ultrasound", href: "/ultrasound" },
              { name: "CT", href: "/ct" },
              { name: "X-ray", href: "/x-ray" },
              { name: "Interventional", href: "/interventional" },
            ].map((s, i) => (
              <li key={s.name} className="flex items-center gap-1.5 sm:gap-2.5">
                {i > 0 && <span aria-hidden className="text-accent">·</span>}
                <Link
                  href={s.href}
                  className="inline-flex min-h-11 origin-center items-center transition-[transform,color,font-weight] duration-[var(--rr-dur-base)] ease-[var(--rr-ease)] hover:scale-110 hover:font-bold hover:text-accent focus-visible:scale-110 focus-visible:font-bold focus-visible:text-accent"
                >
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
          <p style={{ "--d": 2 } as React.CSSProperties} className="rr-hero-in mt-3 hidden text-pretty text-fg-muted sm:block sm:text-[1.08rem] sm:leading-[1.5] md:text-[1.3rem]">
            Most services are bulk billed, and your report reaches your doctor
            within {REPORT_TURNAROUND}.
          </p>

          {/* Tablet and desktop only: on phones the fixed BookingBar already
              carries Call and Book, so repeating them here doubled up. */}
          <div style={{ "--d": 3 } as React.CSSProperties} className="rr-hero-in mt-7 hidden gap-3 [@media(max-height:620px)]:mt-5 sm:flex sm:flex-row sm:items-center md:mt-10">
            <ButtonLink href="/contact" size="lg" echo>
              Book a scan
            </ButtonLink>
            <CallButton variant="ghost" />
          </div>

          {/* fg-muted, not fg-subtle. This line sits over the video like the
              rest, and the subtle token is the lightest on the ramp: it was
              measuring 4.13 against a 4.5 requirement even at 1440, where
              everything else passed comfortably. */}
          {/* Hidden on phones (owner, 30 Nov 2026): the booking bar already
              carries the number. */}
          <p style={{ "--d": 3 } as React.CSSProperties} className="rr-hero-in tabular mt-5 hidden text-[0.95rem] text-fg-muted sm:block md:mt-6">
            Or call{" "}
            <a
              href={clinic.phone.href}
              className="font-medium text-accent hover:underline"
            >
              {clinic.phone.display}
            </a>
            , {clinic.hours.display.toLowerCase()}
          </p>

          <div style={{ "--d": 4 } as React.CSSProperties} className="rr-hero-in hidden sm:block">
            <GoogleRatingBadge className="mt-5 md:mt-6" />
          </div>
        </div>
      </div>

      {/* Phones: the rating sits smaller, low in the bottom left corner of
          the hero (owner, 30 Nov 2026). */}
      <div className="absolute bottom-28 left-6 z-10 origin-bottom-left scale-[0.82] sm:hidden">
        {/* The entrance animates transform, so it sits on an inner wrapper
            and cannot undo the scale above. */}
        <div style={{ "--d": 4 } as React.CSSProperties} className="rr-hero-in">
          <GoogleRatingBadge />
        </div>
      </div>
    </section>
  );
}
