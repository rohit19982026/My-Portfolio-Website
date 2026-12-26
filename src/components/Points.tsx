import type { IconType } from "react-icons";

export type Point = { Icon: IconType; tile: string; text: string; how?: string };

/** Short achievements, each with a small coloured icon as in iPhone Settings. `how` finishes the sentence in lighter text. */
export default function Points({ items, className = "" }: { items: Point[]; className?: string }) {
  return (
    <ul className={className}>
      {items.map(({ Icon, tile, text, how }) => (
        <li key={text} className={`flex gap-3 text-[15px] leading-5 lg:text-[16px] ${how ? "items-start font-semibold" : "items-center font-medium"}`}>
          <span className={`app-icon size-[30px] text-white ${tile}`} aria-hidden>
            <Icon size={17} />
          </span>
          <span>
            {text}
            {how && <span className="mt-0.5 block text-[15px] font-normal text-ink-2"> {how}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
