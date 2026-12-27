"use client";

import { useSyncExternalStore } from "react";

type Zone = { name: string; sub: string; timeZone: string };

/** The time now in minutes since 1970. The server doesn't know the visitor's "now", so it sends none. */
const subscribe = (tick: () => void) => {
  const timer = setInterval(tick, 5000);
  return () => clearInterval(timer);
};
const minuteNow = () => Math.floor(Date.now() / 60000);
const minuteOnServer = () => null;

function timeIn(timeZone: string, minute: number) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(
    minute * 60000,
  );
  const read = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { h: read("hour"), m: read("minute") };
}

/** A row of clocks, as in the iPhone's World Clock widget: white faces by day, dark ones by night. */
export default function WorldClock({ zones, className = "" }: { zones: readonly Zone[]; className?: string }) {
  const minute = useSyncExternalStore(subscribe, minuteNow, minuteOnServer);
  return (
    <ul className={`grid grid-cols-5 ${className}`}>
      {zones.map(({ name, sub, timeZone }) => {
        const time = minute === null ? null : timeIn(timeZone, minute);
        const { h, m } = time ?? { h: 10, m: 10 };
        const night = h < 6 || h >= 18;
        const ink = night ? "#fff" : "#1c1c1e";
        return (
          <li key={timeZone} className="flex flex-col items-center">
            <svg
              viewBox="0 0 100 100"
              className="size-[min(52px,13vw)] rounded-full shadow-[0_2px_8px_rgb(var(--shade)/0.25)] lg:size-11"
              role="img"
              aria-label={time ? `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} now` : "Clock"}
            >
              <circle cx="50" cy="50" r="50" fill={night ? "#1c1c1e" : "#fff"} />
              {Array.from({ length: 12 }, (_, i) => (
                <line key={i} x1="50" y1="6" x2="50" y2={i % 3 ? 11 : 15} stroke={ink} strokeOpacity={i % 3 ? 0.35 : 0.8} strokeWidth="3" transform={`rotate(${i * 30} 50 50)`} />
              ))}
              <line x1="50" y1="50" x2="50" y2="27" stroke={ink} strokeWidth="7" strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m / 2} 50 50)`} />
              <line x1="50" y1="50" x2="50" y2="14" stroke={ink} strokeWidth="4.5" strokeLinecap="round" transform={`rotate(${m * 6} 50 50)`} />
              <circle cx="50" cy="50" r="5" fill="#ff9500" />
            </svg>
            <span className="mt-2 text-[13px] font-semibold leading-4 tracking-[-0.01em] lg:text-[12px]">{name}</span>
            <span className="text-[13px] leading-4 text-on/70 lg:text-[11px]">{sub}</span>
          </li>
        );
      })}
    </ul>
  );
}
