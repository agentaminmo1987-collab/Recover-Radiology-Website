import { MarqueeTouch } from "@/components/marquee-touch";
import { clinic } from "@/lib/clinic";
import { googleReviews } from "@/lib/reviews";
import { ButtonLink, SectionLabel } from "@/components/ui";
import { CountUp } from "@/components/count-up";

/**
 * Five-star Google reviews, as a slow drifting row (owner's request, after the
 * Axis Imaging home page). Server rendered and CSS only: the row is printed
 * twice and slid by exactly half its width, so it loops with no seam.
 *
 * It pauses on hover and keyboard focus. Under reduced motion it does not move
 * at all and becomes a row you can swipe or scroll instead.
 *
 * The rules on WHICH reviews may appear (service, never clinical) live with
 * the data in src/lib/reviews.ts. The Google score comes only from
 * clinic.googleRating; no review markup is ever emitted.
 */
export function GoogleReviews() {
  return (
    <section
      aria-labelledby="reviews-heading"
      className="overflow-hidden py-[var(--rr-space-2xl)]"
    >
      {/* Framed as patient care, with a micro title like the other home
          sections (owner, 1 Dec 2026). Was a centred "What our patients say
          about their visit". */}
      <div className="mx-auto flex max-w-[1180px] flex-col gap-8 px-6 md:flex-row md:items-end md:justify-between md:px-10">
        <div>
          <SectionLabel>Reviews</SectionLabel>
          <h2
            id="reviews-heading"
            className="mt-4 max-w-[18ch] text-balance text-[clamp(1.8rem,3.8vw,2.6rem)] font-semibold leading-[1.1] tracking-[-0.02em]"
          >
            Patient care, in our patients&rsquo; words
          </h2>
          <p className="mt-4 max-w-[44ch] text-pretty leading-[1.6] text-fg-muted">
            Straight from Google, from people who have had their scan with us.
          </p>
        </div>
        <div className="shrink-0">
          <GoogleRatingBadge />
        </div>
      </div>

      <ReviewsRow className="mt-12" />

      <div className="mt-10 flex justify-center px-6">
        {/* Straight to Google's write-a-review box (owner, 30 Nov 2026). The
            badge above still opens the listing to read reviews. */}
        <ButtonLink href={clinic.writeReviewUrl} target="_blank" rel="noopener noreferrer" variant="ghost">
          Leave us a review on Google
        </ButtonLink>
      </div>
    </section>
  );
}

/**
 * The drifting row of reviews on its own, so the Referrers page can show it in
 * "Why refer to us" too (owner, 1 Dec 2026). `compact` narrows the cards for
 * that page's pinned side panel.
 */
export function ReviewsRow({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <>
        <MarqueeTouch />
        <div className={`rr-reviews group overflow-hidden ${className}`} tabIndex={-1}>
          <ul className="rr-reviews__track flex w-max gap-5 px-5">
            {[...googleReviews, ...googleReviews].map((r, i) => (
              <li
                key={`${r.id}-${i}`}
                // The second copy exists only to close the loop.
                aria-hidden={i >= googleReviews.length || undefined}
                className={`flex shrink-0 flex-col rounded-[var(--radius-lg)] border border-[var(--card-border)] bg-[var(--card-bg)] p-6 text-left ${compact ? "w-[260px]" : "w-[300px] sm:w-[340px]"}`}
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--accent-quiet)_14%,transparent)] text-[0.95rem] font-semibold text-accent-quiet"
                  >
                    {r.initials}
                  </span>
                  <p className="inline-flex items-center gap-1.5 text-[0.9rem] font-medium text-fg">
                    <GoogleG small /> Google review
                  </p>
                </div>
                <Stars label="Five out of five stars" className="mt-4" />
                <blockquote className="mt-3 line-clamp-6 text-pretty text-[0.95rem] leading-[1.55] text-fg-muted">
                  &ldquo;{r.text}&rdquo;
                </blockquote>
              </li>
            ))}
          </ul>
        </div>
    </>
  );
}

/**
 * "4.9 ★★★★★ / 160+ Google reviews" beside a G mark, linking to the listing. Used in
 * the hero and above the reviews row; the figures live only in
 * clinic.googleRating.
 */
export function GoogleRatingBadge({
  className = "",
  flyStars = false,
}: {
  className?: string;
  /** Stars fly in once and land in place (hero badge, phone and desktop, owner 30 Nov 2026). */
  flyStars?: boolean;
}) {
  return (
    <a
      href={clinic.reviewUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 items-center gap-3 rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] py-2.5 pl-2.5 pr-5 text-left text-fg transition-colors hover:bg-surface-sunken ${className}`}
    >
      {/* Stacked rather than one long pill, so it never wraps mid-sentence
          on a phone: score and stars on top, the count underneath. */}
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--card-border)] bg-surface">
        <GoogleG large />
      </span>
      <span className="flex flex-col gap-1">
        <span className="flex items-center gap-2">
          <span className="tabular text-[1.35rem] font-semibold leading-none tracking-[-0.01em]">
            <CountUp value={clinic.googleRating.score} />
          </span>
          <Stars label={`Rated ${clinic.googleRating.score} out of 5`} fly={flyStars} />
        </span>
        <span className="text-[0.8rem] leading-tight text-fg-muted">
          <CountUp value={clinic.googleRating.countLabel} /> Google reviews
        </span>
      </span>
    </a>
  );
}

/** Five stars in Google's own star gold, #FBBC04 (owner, 30 Nov 2026: a
 *  deliberate exception to the no-yellow palette, so the rating reads as
 *  Google's). Decorative: the score is in the aria-label and the text beside. */
/* Where each star starts and where it swings through on the way in (see
   .rr-star-fly in globals.css): from above the hero copy, looping round the
   score, then landing in its own slot. Pixels relative to the slot. */
const FLY_PATHS = [
  { x0: 150, y0: -260, x1: -70, y1: -110, x2: -40, y2: 40 },
  { x0: 60, y0: -310, x1: 130, y1: -150, x2: -60, y2: 50 },
  { x0: 220, y0: -230, x1: -90, y1: -70, x2: 60, y2: 45 },
  { x0: 10, y0: -280, x1: 170, y1: -90, x2: -30, y2: 55 },
  { x0: 180, y0: -340, x1: 20, y1: -170, x2: 90, y2: 40 },
];

function Stars({
  label,
  className = "",
  fly = false,
}: {
  label: string;
  className?: string;
  fly?: boolean;
}) {
  return (
    <span role="img" aria-label={label} className={`inline-flex gap-0.5 text-[#FBBC04] ${className}`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          aria-hidden
          viewBox="0 0 20 20"
          // fill as an attribute: the fill-current utility was not being
          // generated, which left every star black instead of brand green.
          fill="currentColor"
          className={`h-4 w-4${fly ? " rr-star-fly" : ""}`}
          style={
            fly
              ? ({
                  "--i": i,
                  "--x0": `${FLY_PATHS[i].x0}px`,
                  "--y0": `${FLY_PATHS[i].y0}px`,
                  "--x1": `${FLY_PATHS[i].x1}px`,
                  "--y1": `${FLY_PATHS[i].y1}px`,
                  "--x2": `${FLY_PATHS[i].x2}px`,
                  "--y2": `${FLY_PATHS[i].y2}px`,
                } as React.CSSProperties)
              : undefined
          }
        >
          <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z" />
        </svg>
      ))}
    </span>
  );
}

/** Google's "G", in its own four colours, as Google's brand guidelines require. */
function GoogleG({ small = false, large = false }: { small?: boolean; large?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className={large ? "h-5 w-5" : small ? "h-3.5 w-3.5" : "h-4 w-4"}>
      <path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.7-2.1 5-4.4 6.6v5.5h7.1c4.2-3.8 6.6-9.5 6.6-16.1z" />
      <path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.6-3.8-12.3-9H4.4v5.7C8 41.1 15.4 46 24 46z" />
      <path fill="#FBBC05" d="M11.7 28.3c-.4-1.3-.7-2.8-.7-4.3s.3-3 .7-4.3V14H4.4C2.9 17 2 20.4 2 24s.9 7 2.4 10l7.3-5.7z" />
      <path fill="#EA4335" d="M24 10.7c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.2 29.9 2 24 2 15.4 2 8 6.9 4.4 14l7.3 5.7c1.7-5.2 6.6-9 12.3-9z" />
    </svg>
  );
}
