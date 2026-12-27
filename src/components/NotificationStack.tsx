"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export type Note = { icon: ReactNode; tile: string; value: string; text: string };

/** How far, or how fast (px per ms), a card has to be dragged before it leaves. */
const FAR = 72;
const FLICK = 0.45;

/** Achievements as a stack of iPhone notifications. Slide the front one away and the next drops in
    from above; the one that left goes to the back, so nothing is ever lost. A tap or "Show all"
    lays them out as a list. How it looks and moves is in globals.css. */
export default function NotificationStack({ items }: { items: Note[] }) {
  const [front, setFront] = useState(0);
  const [open, setOpen] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const [leaving, setLeaving] = useState(0);
  const [arrived, setArrived] = useState(false);
  const [nudge, setNudge] = useState(false);
  const start = useRef<{ x: number; y: number; at: number; moved: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const list = useRef<HTMLUListElement>(null);
  const touched = useRef(false);
  const count = items.length;

  // The first time the stack is on screen, the front card leans aside once to show that it slides.
  useEffect(() => {
    let wait: ReturnType<typeof setTimeout>;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        wait = setTimeout(() => !touched.current && setNudge(true), 1400);
      },
      { threshold: 0.9 },
    );
    if (list.current) seen.observe(list.current);
    return () => {
      seen.disconnect();
      clearTimeout(wait);
      clearTimeout(timer.current);
    };
  }, []);

  const dismiss = (side: number) => {
    const next = () => {
      setFront((f) => (f + 1) % count);
      setLeaving(0);
      setArrived(true);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return next();
    setLeaving(side);
    timer.current = setTimeout(next, 230);
  };

  const down = (e: PointerEvent) => {
    if (open || leaving || e.button !== 0) return;
    touched.current = true;
    setNudge(false);
    start.current = { x: e.clientX, y: e.clientY, at: e.timeStamp, moved: false };
  };
  const move = (e: PointerEvent<HTMLLIElement>) => {
    const s = start.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (!s.moved) {
      // Up and down is the page scrolling; only a sideways pull picks the card up.
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - s.y)) return;
      s.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setDrag(dx);
  };
  const up = (e: PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    setDrag(null);
    if (!s.moved) {
      if (Math.abs(e.clientY - s.y) < 8) setOpen(true);
    } else if (Math.abs(dx) > FAR || Math.abs(dx) / Math.max(e.timeStamp - s.at, 1) > FLICK) {
      dismiss(Math.sign(dx));
    }
  };
  const cancel = () => {
    start.current = null;
    setDrag(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        {/* A label, not a button, so it has no fill to press. */}
        <h3 className="text-[15px] font-bold tracking-[-0.01em]">Achievements</h3>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            touched.current = true;
            setNudge(false);
            setArrived(false);
            setOpen(!open);
          }}
          className="press relative h-8 cursor-pointer rounded-full bg-current/8 px-3 text-[13px] font-semibold after:absolute after:-inset-1.5"
        >
          {open ? "Show less" : "Show all"}
        </button>
      </div>

      {/* Cards slide off to the edges of the tile, and no further. */}
      <div className="-mx-4 overflow-x-clip px-4 pb-1 pt-2.5 lg:-mx-5 lg:px-5">
        <ul ref={list} className="notes" data-open={open || undefined}>
          {items.map(({ icon, tile, value, text }, i) => {
            const depth = (i - front + count) % count;
            const top = !open && depth === 0;
            const style = { "--i": i } as CSSProperties;
            if (top && drag !== null) {
              style.transform = `translateX(${drag}px) rotate(${drag / 45}deg)`;
              style.transition = "none";
            }
            return (
              <li
                key={value}
                className="note"
                style={style}
                data-depth={depth}
                data-leaving={top && leaving ? (leaving > 0 ? "right" : "left") : undefined}
                data-arrive={(top && arrived) || undefined}
                data-nudge={(top && nudge) || undefined}
                onPointerDown={top ? down : undefined}
                onPointerMove={top ? move : undefined}
                onPointerUp={top ? up : undefined}
                onPointerCancel={top ? cancel : undefined}
              >
                <div className="note-body flex gap-3">
                  <span className={`app-icon size-[38px] text-white ${tile}`} aria-hidden>
                    {icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[17px] font-bold leading-[22px] tracking-[-0.015em]">{value}</p>
                    <p className="mt-0.5 text-[15px] leading-5 opacity-80">{text}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Which one is showing, as the dots under an iPhone's Home Screen. */}
      <div className={`flex h-5 items-center justify-center gap-1.5 ${open ? "invisible" : ""}`} aria-hidden>
        {items.map(({ value }, i) => (
          <span key={value} className={`size-[7px] rounded-full bg-current ${i === front ? "opacity-70" : "opacity-20"}`} />
        ))}
      </div>
    </div>
  );
}
