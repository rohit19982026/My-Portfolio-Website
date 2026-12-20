import type { ReactNode } from "react";
import Reveal from "./Reveal";

/** The one section heading style: a short eyebrow and a plain, readable title.
 *  The first time it is seen, the eyebrow rule draws in and the title rises
 *  (only with motion on; see `.section-title` in globals.css). */
export default function SectionTitle({
  eyebrow,
  title,
  children,
  id,
  className = "",
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <Reveal className={`section-title max-w-2xl ${className}`}>
      <p className="flex items-center gap-3 font-heading text-[12px] font-bold uppercase tracking-[0.18em] text-accent">
        <span aria-hidden className="st-rule h-[2px] w-8 bg-accent" />
        {eyebrow}
      </p>
      <div className="st-body">
        <h2
          id={id}
          className="mt-3 font-sans text-[30px] font-extrabold leading-[1.08] tracking-[-0.03em] text-fg sm:text-[42px]"
        >
          {title}
        </h2>
        {children && <div className="mt-4 text-[16px] leading-relaxed text-fg/70 sm:text-[17px]">{children}</div>}
      </div>
    </Reveal>
  );
}
