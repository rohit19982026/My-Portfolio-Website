import type { CSSProperties } from "react";
import Image from "next/image";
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
        <SectionTitle id="work-title" eyebrow={work.eyebrow} title={work.title} highlight="what came of them." />

        <ol className="mt-10 grid gap-4 md:grid-cols-3 md:gap-5">
          {work.areas.map((a, i) => {
            const Icon = ICONS[a.key as keyof typeof ICONS];
            const dark = a.key === "ai";
            return (
              <Reveal
                as="li"
                key={a.key}
                delay={i * 90}
                className={`work-card group relative flex flex-col overflow-hidden rounded-[1.6rem] border p-6 sm:p-7 ${
                  dark
                    ? "border-white/10 bg-ink text-white shadow-[0_30px_60px_-34px_rgba(13,13,15,0.8)]"
                    : "border-card-border bg-surface-alt shadow-[0_1px_2px_rgba(13,13,15,0.04)]"
                }`}
              >
                <span
                  aria-hidden
                  className={`pointer-events-none absolute right-5 top-3 font-heading text-[64px] font-extrabold leading-none tracking-[-0.04em] ${
                    dark ? "text-white/[0.07]" : "text-fg/[0.05]"
                  }`}
                >
                  0{i + 1}
                </span>
                <p className={`flex items-center gap-2.5 font-heading text-[14px] font-semibold ${dark ? "text-lime" : "text-accent"}`}>
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
                      dark ? "bg-lime text-ink" : "bg-accent text-surface-alt"
                    }`}
                  >
                    <Icon size={19} strokeWidth={2} aria-hidden />
                  </span>
                  {a.kicker}
                </p>
                <h3 className={`mt-5 font-sans text-[22px] font-bold leading-snug tracking-[-0.02em] sm:text-[24px] ${dark ? "text-white" : "text-fg"}`}>
                  {a.title}
                </h3>
                <p className={`mt-2.5 text-[15px] leading-relaxed ${dark ? "text-white/70" : "text-fg/70"}`}>{a.body}</p>
                {dark && (
                  <p className="mt-5 flex flex-wrap items-center gap-2" aria-label="Built with Claude and Glean">
                    {[
                      { name: "Claude", src: "/tools/claude.png" },
                      { name: "Glean", src: "/tools/glean.png" },
                    ].map((t) => (
                      <span
                        key={t.name}
                        className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 font-heading text-[13px] font-semibold text-ink"
                      >
                        <Image src={t.src} alt="" width={18} height={18} className="h-[18px] w-[18px] object-contain" />
                        {t.name}
                      </span>
                    ))}
                  </p>
                )}
                <div className="mt-auto pt-6">
                  <div className={`rounded-2xl p-4 ${dark ? "bg-white/[0.07]" : "bg-surface"}`}>
                    <p className={`font-heading text-[12px] font-bold uppercase tracking-[0.12em] ${dark ? "text-lime" : "text-accent"}`}>
                      Result
                    </p>
                    <p className={`mt-1.5 flex items-start gap-2 text-[15px] font-semibold leading-snug ${dark ? "text-white" : "text-fg"}`}>
                      <ArrowRight size={16} strokeWidth={2.4} className={`mt-[3px] shrink-0 ${dark ? "text-lime" : "text-accent"}`} aria-hidden />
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
            <p className="font-heading text-[14px] font-semibold text-accent">One agent, before and after</p>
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
