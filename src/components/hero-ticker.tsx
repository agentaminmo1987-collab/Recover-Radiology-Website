"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * The hero's service line, as a split-flap board (owner, 30 Nov 2026).
 *
 * Shows the four services (as links) for 15 seconds, then each letter flips,
 * departures-board style, to "Bulk billing available", then to "Same day
 * appointments available", then back to the services, and repeats.
 *
 * Pauses while hovered or focused (so a link never disappears under the
 * pointer or the keyboard), while the hero is off screen, and while the tab is
 * hidden. Under reduced motion it never leaves the services. The moving board
 * is hidden from screen readers; they get the services as links and the two
 * messages as one quiet sentence, so nothing is announced every few seconds.
 */

const SERVICES = [
  { name: "Ultrasound", href: "/ultrasound" },
  { name: "CT", href: "/ct" },
  { name: "X-ray", href: "/x-ray" },
  { name: "Interventional", href: "/interventional" },
];
const SERVICES_TEXT = SERVICES.map((s) => s.name).join(" · ");
const LINES = [SERVICES_TEXT, "Bulk billing available", "Same day appointments available"];
const HOLD_MS = [15000, 5000, 5000];

const FLAP_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const STEP_MS = 55;

const randomChar = () => FLAP_CHARS[Math.floor(Math.random() * FLAP_CHARS.length)];

export function HeroTicker({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  const [line, setLine] = useState(0);
  /** null when settled; the in-between characters while flipping. */
  const [flaps, setFlaps] = useState<string[] | null>(null);
  const paused = useRef(false);
  const onScreen = useRef(true);
  const ref = useRef<HTMLDivElement>(null);

  // Off screen: do not change.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (onScreen.current = e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let hold: number | undefined;
    let tick: number | undefined;

    const flipTo = (next: number) => {
      const from = LINES[line];
      const to = LINES[next];
      const len = Math.max(from.length, to.length);
      // Each position starts a little after the one before it and rattles
      // through a few letters before landing, like a real board.
      const start = Array.from({ length: len }, (_, i) => Math.floor(i / 2));
      const spins = Array.from({ length: len }, () => 2 + Math.floor(Math.random() * 4));
      let step = 0;
      tick = window.setInterval(() => {
        step++;
        let done = true;
        const now = Array.from({ length: len }, (_, i) => {
          if (step < start[i]) {
            done = false;
            return from[i] ?? " ";
          }
          if (step < start[i] + spins[i]) {
            done = false;
            const target = to[i] ?? " ";
            return target === " " || target === "·" ? target : randomChar();
          }
          return to[i] ?? " ";
        });
        setFlaps(now);
        if (done) {
          window.clearInterval(tick);
          setFlaps(null);
          setLine(next);
        }
      }, STEP_MS);
    };

    const schedule = () => {
      hold = window.setTimeout(() => {
        if (paused.current || !onScreen.current || document.hidden) return schedule();
        flipTo((line + 1) % LINES.length);
      }, HOLD_MS[line]);
    };
    schedule();
    return () => {
      window.clearTimeout(hold);
      window.clearInterval(tick);
    };
  }, [line]);

  const showLinks = line === 0 && flaps === null;
  const chars = flaps ?? Array.from(LINES[line]);

  return (
    <div
      ref={ref}
      className={`rr-flapboard ${className}`}
      style={style}
      onPointerEnter={() => (paused.current = true)}
      onPointerLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
    >
      {showLinks ? (
        <ul className="flex flex-nowrap items-center gap-x-1.5 whitespace-nowrap sm:gap-x-2.5">
          {SERVICES.map((s, i) => (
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
      ) : (
        <p
          aria-hidden
          className={`flex min-h-11 items-center whitespace-nowrap ${line !== 0 && !flaps ? "font-semibold text-accent" : ""}`}
        >
          {chars.map((c, i) => (
            // The key includes the character, so every change remounts the
            // cell and replays its flap.
            <span key={`${i}-${c}`} className={flaps ? "rr-flap" : "inline-block"}>
              {c === " " ? " " : c}
            </span>
          ))}
        </p>
      )}
      <span className="sr-only">
        Bulk billing and same day appointments available.
      </span>
    </div>
  );
}
