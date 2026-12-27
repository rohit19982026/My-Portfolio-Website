import type { IconType } from "react-icons";

export type Point = { Icon: IconType; tile: string; value: string; text: string };

/** Achievements as rows of an iPhone list: a coloured icon, the result in bold, then how it came about.
    The lines between rows start after the icon, as in Settings. */
export default function Points({ items, className = "" }: { items: Point[]; className?: string }) {
  return (
    <div className={className}>
      {/* A label, not a button, so it has no shadow and nothing to press. */}
      <h3 className="mt-1.5 inline-flex h-7 items-center rounded-full bg-current/8 px-3 text-[13px] font-semibold">
        Achievements
      </h3>
      <ul>
        {items.map(({ Icon, tile, value, text }, i) => (
          <li key={value} className="flex gap-3">
            <span className={`app-icon mt-3 size-[30px] text-white ${tile}`} aria-hidden>
              <Icon size={17} />
            </span>
            <div className={`flex-1 pb-3 pt-2.5 ${i ? "border-t-[0.5px] border-current/20" : ""}`}>
              <p className="text-[17px] font-bold leading-[22px] tracking-[-0.015em]">{value}</p>
              <p className="mt-0.5 text-[15px] leading-5 opacity-80">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
