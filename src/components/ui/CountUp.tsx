"use client";

import { useEffect, useRef } from "react";

/**
 * Counts the whole numbers inside a short figure ("6+", "4–5", "12–15") up
 * from zero once, as the hero comes in. The server renders the final text,
 * so without JS, or with reduced motion (no `.flow-on`), it is simply there.
 * Digits are tabular so the width never jumps while counting.
 */
export default function CountUp({
  value,
  delay = 0,
  duration = 1100,
  className = "",
}: {
  value: string;
  delay?: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !document.documentElement.classList.contains("flow-on")) return;
    const parts = value.split(/(\d+)/);
    const targets = parts.map((p) => (/^\d+$/.test(p) ? Number(p) : null));
    const render = (t: number) =>
      parts.map((p, i) => (targets[i] === null ? p : String(Math.round((targets[i] as number) * t)))).join("");

    el.textContent = render(0);
    let raf = 0;
    let start = 0;
    const ease = (x: number) => 1 - Math.pow(1 - x, 3);
    const tick = (now: number) => {
      if (!start) start = now;
      const x = Math.min(1, (now - start) / duration);
      el.textContent = render(ease(x));
      if (x < 1) raf = requestAnimationFrame(tick);
    };
    const timer = window.setTimeout(() => {
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      el.textContent = value;
    };
  }, [value, delay, duration]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden className={`tabular-nums ${className}`}>
        {value}
      </span>
    </>
  );
}
