"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * The hero's service line, rotating (owner, 30 Nov 2026).
 *
 * Shows the four services (as links) for 4 seconds, then fades to "Bulk
 * billing available", then to "Same day appointments available", then back to
 * the services, and repeats. A plain fade with a slight lift (the split-flap
 * version was tried and dropped by the owner).
 *
 * Pauses while hovered or focused (so a link never disappears under the
 * pointer or the keyboard), while the hero is off screen, and while the tab is
 * hidden. Under reduced motion it never leaves the services. The rotating
 * messages are hidden from screen readers; they get the two messages as one
 * quiet sentence, so nothing is announced every few seconds.
 */

const SERVICES = [
  { name: "Ultrasound", href: "/ultrasound" },
  { name: "CT", href: "/ct" },
  { name: "X-ray", href: "/x-ray" },
  { name: "Interventional", href: "/interventional" },
];
// The opening hours were a third message briefly; they now sit fixed under
// this line in the hero (owner, 30 Nov 2026).
const MESSAGES = ["Bulk billing available", "Same day appointments available"];
// Quicker change-over (owner, 30 Nov 2026; was 6s, 5s, 5s).
const HOLD_MS = [4000, 3000, 3000];
const FADE_MS = 350;

export function HeroTicker({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  const [line, setLine] = useState(0);
  const [shown, setShown] = useState(true);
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
    let swap: number | undefined;
    const schedule = () => {
      hold = window.setTimeout(() => {
        if (paused.current || !onScreen.current || document.hidden) return schedule();
        setShown(false);
        swap = window.setTimeout(() => {
          setLine((l) => (l + 1) % HOLD_MS.length);
          setShown(true);
        }, FADE_MS);
      }, HOLD_MS[line]);
    };
    schedule();
    return () => {
      window.clearTimeout(hold);
      window.clearTimeout(swap);
    };
  }, [line]);

  return (
    <div
      ref={ref}
      className={className}
      style={style}
      onPointerEnter={() => (paused.current = true)}
      onPointerLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
    >
      <div
        data-ticker
        className={
          "transition-[opacity,transform] ease-[var(--rr-ease)] " +
          (shown ? "translate-y-0 opacity-100" : "-translate-y-1.5 opacity-0")
        }
        style={{ transitionDuration: `${FADE_MS}ms` }}
      >
        {line === 0 ? (
          <ul className="flex flex-nowrap items-center gap-x-1.5 whitespace-nowrap font-semibold sm:gap-x-2.5">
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
          <p aria-hidden className="flex min-h-11 items-center whitespace-nowrap font-semibold text-accent">
            {MESSAGES[line - 1]}
          </p>
        )}
      </div>
      <span className="sr-only">
        Bulk billing and same day appointments available.
      </span>
    </div>
  );
}
