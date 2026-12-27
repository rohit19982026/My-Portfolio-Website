"use client";

import { useEffect, useRef, type ReactNode } from "react";

export type Win = {
  icon: ReactNode;
  value: string;
  text: string;
};

/** Achievements, every one on show, as rows of one iPhone list. Each row rises into place
    once, the first time it is scrolled to. The motion is in globals.css. */
export default function Wins({ items }: { items: Win[] }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) => {
        let order = 0;
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          const row = target as HTMLElement;
          row.style.setProperty("--wait", `${order++ * 110}ms`);
          row.dataset.in = "";
          watch.unobserve(row);
        });
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    list.current?.querySelectorAll("li").forEach((row) => watch.observe(row));
    return () => watch.disconnect();
  }, []);

  return (
    <div>
      <h3 className="text-[15px] font-bold tracking-[-0.01em]">Achievements</h3>
      <ul ref={list} className="mt-1">
        {items.map(({ icon, value, text }) => (
          <li key={value} className="win">
            <span className="app-icon win-icon size-[34px] text-white" aria-hidden>
              {icon}
            </span>
            <div className="win-body min-w-0 flex-1">
              <p className="text-[17px] font-semibold leading-[22px] tracking-[-0.018em] text-ink">{value}</p>
              <p className="mt-0.5 text-[15px] leading-5 text-ink-2">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
