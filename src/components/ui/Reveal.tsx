"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Fades a block up once, the first time it comes into view. Plain CSS does the
 * motion (see `.reveal` in globals.css) and only once the page's motion system
 * is on (`.flow-on`), so with no JS or with reduced motion the content is
 * simply there. Nothing waits on scroll position after that first look.
 */
export default function Reveal({
  children,
  as: Tag = "div",
  delay = 0,
  className = "",
  style,
}: {
  children: ReactNode;
  as?: "div" | "li" | "article" | "section" | "ul" | "ol";
  delay?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.classList.add("is-in");
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px 0px 0px", threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      // @ts-expect-error the ref fits every tag in the union
      ref={ref}
      className={`reveal ${className}`}
      style={{ ...style, "--rd": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
