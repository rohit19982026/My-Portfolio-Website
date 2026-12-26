import type { IconType } from "react-icons";

export type Point = { Icon: IconType; tile: string; text: string };

/** Short one-line achievements, each with a small coloured icon as in iPhone Settings. */
export default function Points({ items, className = "" }: { items: Point[]; className?: string }) {
  return (
    <ul className={`space-y-2.5 ${className}`}>
      {items.map(({ Icon, tile, text }) => (
        <li key={text} className="flex items-center gap-3 text-[15px] font-medium leading-5 lg:text-[16px]">
          <span className={`app-icon size-[30px] text-white ${tile}`} aria-hidden>
            <Icon size={17} />
          </span>
          {text}
        </li>
      ))}
    </ul>
  );
}
