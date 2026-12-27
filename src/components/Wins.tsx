"use client";

import { useEffect, useRef, type ReactNode } from "react";

export type Win = {
  icon: ReactNode;
  tone: "teal" | "blue" | "orange" | "gold";
  value: string;
  text: string;
  /** Count the headline's first number up from zero as the card arrives. */
  count?: boolean;
};

const COUNT_MS = 1100;

/** Achievements, every one on show, each in its own tinted card. A card springs in as it is
    scrolled to, colour sweeps across it, its symbol moves and its number counts up. The words
    never fade or hide. The motion is in globals.css. */
export default function Wins({ items }: { items: Win[] }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const frames = new Map<Element, number>();
    const finish = (card: Element) => {
      cancelAnimationFrame(frames.get(card) ?? 0);
      const figure = card.querySelector<HTMLElement>("[data-to]");
      if (figure) figure.textContent = figure.dataset.to!;
    };
    const play = (card: HTMLElement, wait: number) => {
      card.style.setProperty("--wait", `${wait}ms`);
      card.dataset.in = "";
      const figure = card.querySelector<HTMLElement>("[data-to]");
      if (!figure) return;
      const to = Number(figure.dataset.to);
      const from = performance.now() + wait;
      const step = (now: number) => {
        const t = Math.min(Math.max((now - from) / COUNT_MS, 0), 1);
        figure.textContent = String(Math.round(to * (1 - (1 - t) ** 3)));
        if (t < 1) frames.set(card, requestAnimationFrame(step));
      };
      step(performance.now());
    };
    const watch = new IntersectionObserver(
      (entries) => {
        let order = 0;
        entries.forEach(({ target, isIntersecting, intersectionRatio }) => {
          const card = target as HTMLElement;
          if (intersectionRatio >= 0.6) {
            if (card.dataset.in === undefined) play(card, order++ * 160);
          } else if (!isIntersecting) {
            // Out of sight: set it back, so it plays again the next time it is scrolled to.
            finish(card);
            delete card.dataset.in;
          }
        });
      },
      { threshold: [0, 0.6] },
    );
    list.current?.querySelectorAll("li").forEach((card) => watch.observe(card));
    return () => {
      watch.disconnect();
      frames.forEach((_, card) => finish(card));
    };
  }, []);

  return (
    <div>
      <h3 className="text-[15px] font-bold tracking-[-0.01em]">Achievements</h3>
      <ul ref={list} className="wins -mx-4 mt-2 flex flex-col gap-2 overflow-x-clip px-4 pb-3 lg:-mx-5 lg:px-5">
        {items.map(({ icon, tone, value, text, count }) => {
          const [, before, figure, after] = (count && value.match(/^(\D*)(\d+)(.*)$/)) || [];
          return (
            <li key={value} className={`win win-${tone}`}>
              <span className="app-icon win-icon size-[34px] text-white" aria-hidden>
                {icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="win-value text-[17px] font-bold leading-[22px] tracking-[-0.015em]">
                  {figure ? (
                    <>
                      <span className="sr-only">{value}</span>
                      <span aria-hidden>
                        {before}
                        {/* An unseen copy of the final figure holds its width, so nothing shifts while it counts. */}
                        <span className="inline-grid text-right tabular-nums">
                          <span className="invisible [grid-area:1/1]">{figure}</span>
                          <span data-to={figure} className="[grid-area:1/1]">
                            {figure}
                          </span>
                        </span>
                        {after}
                      </span>
                    </>
                  ) : (
                    value
                  )}
                </p>
                <p className="mt-0.5 text-[15px] leading-5 opacity-80">{text}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
