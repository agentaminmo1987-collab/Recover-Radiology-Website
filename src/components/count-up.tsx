"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts a number up from zero the first time it comes into view (owner,
 * 30 Nov 2026: the Google rating and review count count up on load).
 *
 * The server renders the final value, so search engines, no-JS visitors and
 * the first paint all read the real figure. Reduced motion skips the count.
 * Accepts strings like "4.9" or "160+": the digits animate, the rest stays.
 */
export function CountUp({ value, duration = 1200 }: { value: string; duration?: number }) {
  const match = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!match || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Phones only for now (owner, 30 Nov 2026: mobile first, leave desktop).
    if (window.matchMedia("(min-width: 640px)").matches) return;

    const [, before, num, after] = match;
    const target = parseFloat(num);
    const decimals = num.includes(".") ? num.split(".")[1].length : 0;
    let raf = 0;

    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setShown(`${before}${(target * eased).toFixed(decimals)}${after}`);
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      setShown(`${before}${(0).toFixed(decimals)}${after}`);
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          run();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {shown}
    </span>
  );
}
