import Image from "next/image";
import { ArrowRight, Bot, Handshake, Rocket } from "lucide-react";
import Reveal from "./ui/Reveal";
import SectionTitle from "./ui/SectionTitle";
import { work } from "@/lib/content";

const ICONS = { delivery: Rocket, clients: Handshake, ai: Bot } as const;

/*
 * One card per kind of visitor: what they need, what he does about it, one
 * result, and the next click. A visitor should be able to read only their own
 * card and still leave with the point.
 */
export default function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="bg-surface py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionTitle id="work-title" eyebrow={work.eyebrow} title={work.title} highlight={work.highlight} />

        <ul className="mt-8 grid gap-4 md:grid-cols-3 md:gap-5">
          {work.cards.map((c, i) => {
            const Icon = ICONS[c.key as keyof typeof ICONS];
            const dark = c.key === "ai";
            return (
              <Reveal
                as="li"
                key={c.key}
                delay={i * 90}
                className={`flex flex-col rounded-[1.6rem] border p-6 ${
                  dark
                    ? "border-white/10 bg-ink text-white shadow-[0_30px_60px_-34px_rgba(13,13,15,0.8)]"
                    : "border-card-border bg-surface-alt shadow-[0_1px_2px_rgba(13,13,15,0.04)]"
                }`}
              >
                <p className={`flex items-center gap-2.5 font-heading text-[14px] font-semibold ${dark ? "text-lime" : "text-accent"}`}>
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                      dark ? "bg-lime text-ink" : "bg-accent text-surface-alt"
                    }`}
                  >
                    <Icon size={19} strokeWidth={2} aria-hidden />
                  </span>
                  {c.who}
                  {dark && (
                    <span className="ml-auto flex gap-1.5" role="img" aria-label="Built with Claude and Glean">
                      {["claude", "glean"].map((t) => (
                        <span key={t} className="flex h-8 w-8 items-center justify-center rounded-full bg-white">
                          <Image src={`/tools/${t}.png`} alt="" width={18} height={18} className="h-[18px] w-[18px] object-contain" />
                        </span>
                      ))}
                    </span>
                  )}
                </p>
                <h3 className="mt-4 font-sans text-[22px] font-bold leading-snug tracking-[-0.02em] sm:text-[24px]">{c.title}</h3>
                <p className={`mt-2 text-[15px] leading-relaxed ${dark ? "text-white/70" : "text-fg/70"}`}>{c.body}</p>
                <p className={`mt-4 text-[15px] font-semibold leading-snug ${dark ? "text-lime" : "text-fg"}`}>
                  {/* keep ranges like $200K–$300K on one line */}
                  {c.proof.replace(/–/g, "\u2060–\u2060")}
                </p>
                <a
                  href={c.cta.href}
                  className={`group mt-auto inline-flex min-h-11 items-center gap-2 pt-4 font-heading text-[14.5px] font-bold ${
                    dark ? "text-white" : "text-accent"
                  }`}
                >
                  <span className="ulink">{c.cta.label}</span>
                  <ArrowRight size={16} strokeWidth={2.4} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
                </a>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
