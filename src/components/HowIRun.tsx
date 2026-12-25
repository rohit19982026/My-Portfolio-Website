import { BarChart3, CalendarDays, Check, Receipt, Repeat, Sparkles } from "lucide-react";
import Reveal from "./ui/Reveal";
import SectionTitle from "./ui/SectionTitle";
import { how } from "@/lib/content";

const ICONS = { week: CalendarDays, sprint: Repeat, month: Receipt, quarter: BarChart3 } as const;

/** What a client can count on, beside the routine that makes it happen. */
export default function HowIRun() {
  return (
    <section id="how" aria-labelledby="how-title" className="bg-surface-alt py-14 sm:py-20">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <SectionTitle id="how-title" eyebrow={how.eyebrow} title={how.title} highlight={how.highlight} />
          <ul className="mt-6 space-y-3">
            {how.promises.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[16px] leading-snug text-fg/85">
                <span className="mt-[2px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lime text-ink">
                  <Check size={13} strokeWidth={3} aria-hidden />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <Reveal>
          <ul className="overflow-hidden rounded-2xl border border-card-border">
            {how.rhythm.map((r, i) => {
              const Icon = ICONS[r.key as keyof typeof ICONS];
              return (
                <li key={r.key} className={`flex items-center gap-4 px-4 py-4 sm:px-5 ${i ? "border-t border-card-border" : ""}`}>
                  <span className="flex w-[118px] shrink-0 items-center gap-2 font-heading text-[14px] font-bold text-accent">
                    <Icon size={17} strokeWidth={2} aria-hidden />
                    {r.every}
                  </span>
                  <span className="min-w-0 flex-1 text-[15px] leading-snug text-fg/80">{r.what}</span>
                  {r.agent && (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lime text-ink">
                      <Sparkles size={14} role="img" aria-label="Run by my agents" />
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-3 flex items-center gap-2 text-[13.5px] text-fg/60">
            <span aria-hidden className="flex h-5 w-5 items-center justify-center rounded-full bg-lime text-ink">
              <Sparkles size={11} />
            </span>
            My agents run these
          </p>
        </Reveal>
      </div>
    </section>
  );
}
