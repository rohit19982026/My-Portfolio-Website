import Link from "next/link";
import type { CSSProperties } from "react";
import Reveal from "./ui/Reveal";
import { demo } from "@/lib/content";

/*
 * One before-and-after, drawn to scale: when it comes into view the "before"
 * bar fills to 10 hours, then the "after" bar grows to its true share (30 of
 * 600 minutes). With no motion it simply shows the finished state.
 */
export default function AuditBars() {
  const { audit } = demo;
  const afterShare = audit.after.minutes / audit.before.minutes;

  return (
    <Reveal className="audit mt-8 grid gap-5 border-t-2 border-fg pt-6 sm:mt-4 md:grid-cols-[0.8fr_1.2fr] md:items-center md:gap-10">
      <div>
        <h3 className="font-sans text-[20px] font-bold leading-snug tracking-[-0.02em] text-fg sm:text-[22px]">{audit.label}</h3>
        <p className="mt-1.5 text-[16px] leading-relaxed text-fg/75">{audit.detail}</p>
        <Link href={audit.link.href} className="inline-flex min-h-11 items-center font-heading text-[15px] font-bold text-accent">
          <span className="ulink">{audit.link.label}</span>
        </Link>
      </div>
      <div className="space-y-3.5">
        {[audit.before, audit.after].map((row, i) => (
          <div key={row.text}>
            <p className="flex items-baseline justify-between text-[16px]">
              <span className="text-fg/75">{row.text}</span>
              <span className="font-heading font-bold text-fg">{row.value}</span>
            </p>
            <div className="mt-1.5 h-6 overflow-hidden rounded-md bg-fg/[0.06] ring-1 ring-inset ring-fg/25" aria-hidden>
              <div
                className={`h-full ${i ? "audit-after bg-lime" : "audit-before bg-fg/30"}`}
                style={i ? ({ "--to": afterShare } as CSSProperties) : undefined}
              />
            </div>
          </div>
        ))}
      </div>
    </Reveal>
  );
}
