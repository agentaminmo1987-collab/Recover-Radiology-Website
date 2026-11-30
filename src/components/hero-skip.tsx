"use client";

import { useEffect } from "react";

/**
 * The hero's copy fades in after the video has had a moment on its own
 * (owner, 30 Nov 2026). If the visitor touches, clicks, scrolls or presses a
 * key first, they are already engaging, so everything appears at once: this
 * adds `rr-hero-now` to <html>, which cancels the delay (see globals.css).
 *
 * Renders nothing. Without JavaScript the CSS entrance still completes on its
 * own, so nothing can stay hidden.
 */
export function HeroSkip() {
  useEffect(() => {
    const root = document.documentElement;
    const now = () => {
      root.classList.add("rr-hero-now");
      off();
    };
    const events = ["pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;
    const off = () => events.forEach((e) => window.removeEventListener(e, now));
    events.forEach((e) => window.addEventListener(e, now, { passive: true, once: true }));
    // Already scrolled (a reload part way down the page): show at once.
    if (window.scrollY > 0) now();
    return off;
  }, []);
  return null;
}
