"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

// useLayoutEffect on the client, a no-op name on the server, so the reset to
// zero below happens before the first paint and never as a visible flicker.
const useBeforePaint = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// The number starts at its REAL value and only counts up as a flourish.
//
// It used to start at 0 and wait for the script and the scroll position, so
// the page as the server sent it read "0+ years farming, 0% Non-GMO feed, ~0wk
// on pasture". Anyone who read the hero before the count fired saw those, and
// with JavaScript off or slow they were simply what the site said. The house
// rule is that the un-animated state is the finished state. Now the HTML
// carries 10+, 100% and ~8wk; the script drops the number to zero before the
// first paint and counts it back up once it is on screen.
export default function CountUp({
  to = 0,
  prefix = "",
  suffix = "",
  duration = 900,
  className = "",
}) {
  const [val, setVal] = useState(to);
  const ref = useRef(null);
  const done = useRef(false);

  useBeforePaint(() => {
    const el = ref.current;
    if (!el || to === 0) return;
    // Reduced motion, or a browser with no observer: leave the real value.
    if (
      !("IntersectionObserver" in window) ||
      (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }
    setVal(0);
    let raf = 0;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !done.current) {
            done.current = true;
            const start = performance.now();
            const tick = (now) => {
              const p = Math.min((now - start) / duration, 1);
              const eased = 1 - Math.pow(1 - p, 3);
              setVal(Math.round(to * eased));
              if (p < 1) raf = requestAnimationFrame(tick);
            };
            raf = requestAnimationFrame(tick);
          }
        });
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
      // If the effect is torn down mid-count, do not strand a partial number.
      if (!done.current) setVal(to);
    };
  }, [to, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {val}
      {suffix}
    </span>
  );
}
