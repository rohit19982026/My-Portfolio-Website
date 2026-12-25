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
    <Reveal className="audit mt-6 grid gap-5 rounded-2xl border border-card-border bg-surface-alt p-6 sm:p-7 md:grid-cols-[0.8fr_1.2fr] md:items-center md:gap-10">
      <div>
        <h3 className="font-sans text-[20px] font-bold leading-snug tracking-[-0.02em] text-fg sm:text-[22px]">{audit.label}</h3>
        <p className="mt-1.5 text-[15px] leading-relaxed text-fg/70">{audit.detail}</p>
      </div>
      <div className="space-y-3.5">
        {[audit.before, audit.after].map((row, i) => (
          <div key={row.text}>
            <p className="flex items-baseline justify-between text-[14px]">
              <span className="text-fg/65">{row.text}</span>
              <span className={`font-heading font-bold ${i ? "text-accent" : "text-fg"}`}>{row.value}</span>
            </p>
            <div className="mt-1.5 h-4 overflow-hidden rounded-full bg-fg/[0.06]" aria-hidden>
              <div
                className={`h-full rounded-full ${i ? "audit-after bg-accent" : "audit-before bg-fg/25"}`}
                style={i ? ({ "--to": afterShare } as CSSProperties) : undefined}
              />
            </div>
          </div>
        ))}
      </div>
    </Reveal>
  );
}
