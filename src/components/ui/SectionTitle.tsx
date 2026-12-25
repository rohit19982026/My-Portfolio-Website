import type { ReactNode } from "react";
import Reveal from "./Reveal";

/** The one section heading style: a big bold title and an optional intro. An
 *  eyebrow pill and a lime marker on the closing words are there if needed. The first time it is seen the marker draws in and the
 *  title rises (only with motion on; see `.section-title` in globals.css). */
export default function SectionTitle({
  eyebrow,
  title,
  highlight,
  children,
  id,
  className = "",
}: {
  eyebrow?: string;
  title: string;
  /** The end of `title` to mark, e.g. "with Claude in the loop." */
  highlight?: string;
  children?: ReactNode;
  id?: string;
  className?: string;
}) {
  const cut = highlight && title.endsWith(highlight) ? title.length - highlight.length : -1;
  const lead = cut >= 0 ? title.slice(0, cut) : title;
  const mark = cut >= 0 ? title.slice(cut) : "";

  return (
    <Reveal className={`section-title max-w-3xl ${className}`}>
      {eyebrow && (
        <p className="eyebrow-pill">
          <span aria-hidden className="eyebrow-dot" />
          {eyebrow}
        </p>
      )}
      <div className="st-body">
        <h2
          id={id}
          className={`${eyebrow ? "mt-4 " : ""}text-balance font-sans text-[32px] font-extrabold leading-[1.06] tracking-[-0.035em] text-fg sm:text-[46px]`}
        >
          {lead}
          {mark && <span className="title-mark">{mark}</span>}
        </h2>
        {children && <div className="mt-4 max-w-2xl text-[16px] leading-relaxed text-fg/70 sm:text-[17px]">{children}</div>}
      </div>
    </Reveal>
  );
}
