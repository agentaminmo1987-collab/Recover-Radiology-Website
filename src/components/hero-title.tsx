"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * The hero title, with its opening words rotating (owner, 1 Dec 2026):
 * "Radiology Services" changes to "Ultrasound Scans", "CT Scans", "X-rays",
 * "Pain Management" and "Interventional Procedures", then back, while
 * "for Adelaide's southern suburbs" stays put. This replaced the rotating
 * service links under the title.
 *
 * The change is a reel, after foxo.com's hero (owner, 1 Dec 2026): the words
 * roll up and away on a drum, blurring and fading as they go, while the next
 * roll up into place from below. The roll is slow and soft; the hold between
 * changes stays short. The words are forest green, the site accent (owner:
 * Bloom blue was tried and was "a bit too aggressive").
 *
 * The rotating words sit on their own line and never wrap. A phrase too long
 * for the column ("Interventional Procedures" on a phone) is set smaller until
 * it fits, so the title is the same height for every phrase and nothing below
 * it moves.
 *
 * Screen readers and search engines get the full title once, as plain text.
 * Pauses off screen and in a hidden tab; under reduced motion it stays on the
 * first phrase.
 */

const PHRASES = [
  "Radiology Services",
  "Ultrasound Scans",
  "CT Scans",
  "X-rays",
  "Pain Management",
  "Interventional Procedures",
];
const FIRST_HOLD_MS = 3500;
const HOLD_MS = 2400;
const ROLL_MS = 900;

// The drum: rotate about an axis behind the words, like foxo's reel.
const BELOW = "translateZ(-0.5em) rotateX(55deg) translateZ(0.5em)";
const ABOVE = "translateZ(-0.5em) rotateX(-55deg) translateZ(0.5em)";

// Runs before paint in the browser; plain effect on the server (no warning).
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function HeroTitle({
  title,
  className = "",
  style,
}: {
  /** The full title, which starts with PHRASES[0]. */
  title: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const rest = title.startsWith(PHRASES[0]) ? title.slice(PHRASES[0].length).trim() : title;
  const [i, setI] = useState(0);
  const [scale, setScale] = useState<number[]>(() => PHRASES.map(() => 1));
  const slot = useRef<HTMLSpanElement>(null);
  const measures = useRef<(HTMLSpanElement | null)[]>([]);
  const onScreen = useRef(true);

  // Fit each phrase to the column: full size where it fits, smaller where not.
  useIsoLayoutEffect(() => {
    const el = slot.current;
    if (!el) return;
    const fit = () => {
      const room = el.clientWidth;
      if (!room) return;
      setScale(
        PHRASES.map((_, k) => {
          const w = measures.current[k]?.offsetWidth ?? 0;
          return w > room ? Math.floor((room / w) * 1000) / 1000 : 1;
        }),
      );
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = slot.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (onScreen.current = e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let hold: number | undefined;
    const schedule = () => {
      hold = window.setTimeout(
        () => {
          if (!onScreen.current || document.hidden) return schedule();
          setI((k) => (k + 1) % PHRASES.length);
        },
        // The roll itself counts towards the hold, so the words rest for HOLD_MS.
        (i === 0 ? FIRST_HOLD_MS : HOLD_MS) + ROLL_MS,
      );
    };
    schedule();
    return () => window.clearTimeout(hold);
  }, [i]);

  const prev = (i - 1 + PHRASES.length) % PHRASES.length;

  return (
    <h1 className={className} style={style}>
      <span className="sr-only">{title}</span>
      <span aria-hidden className="block">
        {/* All phrases share one grid cell, baselines aligned, so the line is
            always one full size line tall. */}
        <span
          ref={slot}
          className="relative grid items-baseline whitespace-nowrap text-accent [perspective:12em]"
        >
          {PHRASES.map((p, k) => {
            const state = k === i ? "in" : k === prev ? "out" : "wait";
            return (
              <span
                key={p}
                data-hero-phrase={state === "in" ? "" : undefined}
                className="[grid-area:1/1] [backface-visibility:hidden] [transform-origin:50%_50%]"
                style={{
                  fontSize: `${scale[k]}em`,
                  opacity: state === "in" ? 1 : 0,
                  filter: state === "in" ? "blur(0)" : "blur(6px)",
                  transform: state === "in" ? "none" : state === "out" ? ABOVE : BELOW,
                  // Waiting phrases jump back below at once, unseen.
                  transition:
                    state === "wait"
                      ? "none"
                      : `opacity ${ROLL_MS}ms ease, filter ${ROLL_MS}ms ease, transform ${ROLL_MS}ms cubic-bezier(0.3, 0, 0.2, 1)`,
                }}
              >
                {p}
              </span>
            );
          })}
          {/* Off-screen copies at full size, measured to work out the fit. */}
          {PHRASES.map((p, k) => (
            <span
              key={`m-${p}`}
              ref={(n) => {
                measures.current[k] = n;
              }}
              className="pointer-events-none invisible absolute left-0 top-0 whitespace-nowrap"
            >
              {p}
            </span>
          ))}
        </span>
        <span className="block">{rest}</span>
      </span>
    </h1>
  );
}
