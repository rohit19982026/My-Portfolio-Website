import type { CSSProperties } from "react";
import { ArrowRight, Bot, Handshake, Rocket } from "lucide-react";
import Reveal from "./ui/Reveal";
import SectionTitle from "./ui/SectionTitle";
import { work } from "@/lib/content";

const ICONS = { delivery: Rocket, clients: Handshake, ai: Bot } as const;

/*
 * What I own and what came of it: three cards, each ending on its proof, and
 * one before-and-after drawn to scale. The billing audit bar is the only
 * moving picture on the page that carries a number: when it comes into view
 * the "after" bar shrinks from the full 10 hours to its true share (30 of 600
 * minutes). With no motion it simply shows the finished state.
 */
export default function Work() {
  const { audit } = work;
  const afterShare = audit.after.minutes / audit.before.minutes;

  return (
    <section id="work" aria-labelledby="work-title" className="bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionTitle id="work-title" eyebrow={work.eyebrow} title={work.title} />

        <ol className="mt-10 grid gap-4 md:grid-cols-3 md:gap-5">
          {work.areas.map((a, i) => {
            const Icon = ICONS[a.key as keyof typeof ICONS];
            return (
              <Reveal
                as="li"
                key={a.key}
                delay={i * 90}
                className="work-card flex flex-col rounded-2xl border border-card-border bg-surface-alt p-6 transition-[box-shadow,border-color] duration-300 hover:border-accent/30 hover:shadow-[0_18px_40px_-26px_rgba(13,13,15,0.4)] sm:p-7"
              >
                <p className="flex items-center gap-2.5 font-heading text-[12px] font-bold uppercase tracking-[0.14em] text-accent">
                  <span className="wc-icon flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-surface-alt">
                    <Icon size={18} strokeWidth={2} aria-hidden />
                  </span>
                  {a.kicker}
                </p>
                <h3 className="mt-4 font-sans text-[21px] font-bold leading-snug tracking-[-0.02em] text-fg sm:text-[23px]">
                  {a.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-fg/70">{a.body}</p>
                <div className="mt-auto pt-6">
                  <div className="border-t border-card-border pt-4">
                    <p className="font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-fg/45">Result</p>
                    <p className="mt-1.5 flex items-start gap-2 text-[15px] font-semibold leading-snug text-fg">
                      <ArrowRight size={16} strokeWidth={2.4} className="wc-arrow mt-[3px] shrink-0 text-accent" aria-hidden />
                      {a.proof.replace(/(\d)–(\d)/g, "$1\u2060–\u2060$2")}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </ol>

        <Reveal className="audit mt-5 grid gap-6 rounded-2xl border border-card-border bg-surface-alt p-6 sm:p-8 md:grid-cols-[0.8fr_1.2fr] md:items-center md:gap-10">
          <div>
            <p className="font-heading text-[12px] font-bold uppercase tracking-[0.14em] text-accent">One agent, before and after</p>
            <h3 className="mt-2 font-sans text-[22px] font-bold leading-snug tracking-[-0.02em] text-fg sm:text-[26px]">
              {audit.label}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-fg/70">{audit.detail}</p>
          </div>

          <figure aria-label={`${audit.label}: ${audit.before.value} by hand, ${audit.after.value} with the agent`}>
            <div className="space-y-4" aria-hidden>
              <div>
                <div className="flex items-baseline justify-between text-[13.5px]">
                  <span className="text-fg/60">{audit.before.text}</span>
                  <span className="font-heading font-bold text-fg">{audit.before.value}</span>
                </div>
                <div className="mt-1.5 h-4 overflow-hidden rounded-full bg-fg/[0.06]">
                  <div className="audit-before h-full rounded-full bg-fg/25" />
                </div>
              </div>
              <div>
                <div className="flex items-baseline justify-between text-[13.5px]">
                  <span className="text-fg/60">{audit.after.text}</span>
                  <span className="font-heading font-bold text-accent">{audit.after.value}</span>
                </div>
                <div className="mt-1.5 h-4 overflow-hidden rounded-full bg-fg/[0.06]">
                  <div
                    className="audit-after h-full rounded-full bg-accent"
                    style={{ "--to": afterShare } as CSSProperties}
                  />
                </div>
              </div>
            </div>
            <figcaption className="mt-3 text-[12.5px] text-fg/50">Bars drawn to scale.</figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
