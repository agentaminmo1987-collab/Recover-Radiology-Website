"use client";

import { useEffect } from "react";

/**
 * Touch screens: the drifting rows (Google reviews, Our partners) can be
 * swiped as well as watched (owner, 1 Dec 2026).
 *
 * On a device without hover, each `.rr-reviews` row becomes a real horizontal
 * scroller (`.rr-reviews--touch`) and the CSS drift is replaced by a slow
 * scrollLeft drift at the same speed, so a swipe simply moves the row. A touch
 * pauses the drift; it resumes three seconds after the finger lifts. The row
 * is printed twice, so wrapping by half its width is seamless in both
 * directions. Desktop keeps the CSS drift (pauses on hover); reduced motion
 * keeps its own still, swipeable row from globals.css.
 */
const DRIFT_SECONDS = 90; // same as the CSS rr-reviews-drift
const RESUME_MS = 3000;

export function MarqueeTouch() {
  useEffect(() => {
    if (!window.matchMedia("(hover: none)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cleanups: Array<() => void> = [];
    // Each row is claimed once, so two instances on one page do not double up.
    document.querySelectorAll<HTMLElement>(".rr-reviews:not(.rr-reviews--touch)").forEach((row) => {
      row.classList.add("rr-reviews--touch");
      let pos = row.scrollLeft;
      let last = performance.now();
      let held = false;
      let resumeAt = 0;
      let frame = 0;
      let lastSet = -1;

      const half = () => row.scrollWidth / 2;
      const wrap = () => {
        const h = half();
        if (h <= 0) return;
        if (row.scrollLeft >= h) row.scrollLeft -= h;
        else if (row.scrollLeft <= 0) row.scrollLeft += h;
      };

      const tick = (now: number) => {
        const dt = Math.min(now - last, 64);
        last = now;
        // Moved by something other than the drift (a swipe, momentum, a
        // trackpad): treat it as the user and pause, even without touch events.
        if (lastSet >= 0 && Math.abs(row.scrollLeft - lastSet) > 2) {
          resumeAt = now + RESUME_MS;
          lastSet = -1;
        }
        if (!held && now >= resumeAt) {
          pos += (half() / DRIFT_SECONDS) * (dt / 1000);
          if (pos >= half()) pos -= half();
          row.scrollLeft = pos;
          lastSet = row.scrollLeft;
        } else {
          lastSet = -1;
          wrap();
          pos = row.scrollLeft;
        }
        frame = requestAnimationFrame(tick);
      };

      const down = () => {
        held = true;
      };
      const up = () => {
        held = false;
        resumeAt = performance.now() + RESUME_MS;
        pos = row.scrollLeft;
      };
      const onScroll = () => {
        if (held || performance.now() < resumeAt) {
          wrap();
          pos = row.scrollLeft;
        }
      };

      row.addEventListener("touchstart", down, { passive: true });
      row.addEventListener("touchend", up, { passive: true });
      row.addEventListener("touchcancel", up, { passive: true });
      row.addEventListener("scroll", onScroll, { passive: true });
      frame = requestAnimationFrame(tick);

      cleanups.push(() => {
        cancelAnimationFrame(frame);
        row.removeEventListener("touchstart", down);
        row.removeEventListener("touchend", up);
        row.removeEventListener("touchcancel", up);
        row.removeEventListener("scroll", onScroll);
        row.classList.remove("rr-reviews--touch");
      });
    });
    return () => cleanups.forEach((c) => c());
  }, []);

  return null;
}
