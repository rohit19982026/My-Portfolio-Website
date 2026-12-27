"use client";

import { useEffect } from "react";

/** Marks each tile with data-in the first time it comes on screen. The motion itself is in globals.css. */
export default function Arrive() {
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .forEach(({ target }, i) => {
            (target as HTMLElement).style.setProperty("--wait", `${i * 70}ms`);
            target.setAttribute("data-in", "");
            seen.unobserve(target);
          });
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    document.querySelectorAll(".widget").forEach((tile) => seen.observe(tile));
    return () => seen.disconnect();
  }, []);

  return null;
}
