import Reveal from "./ui/Reveal";
import SectionTitle from "./ui/SectionTitle";
import { help } from "@/lib/content";

/** One entry per kind of visitor, so each can read only their own. */
export default function WhoIHelp() {
  return (
    <section id="help" aria-labelledby="help-title" className="bg-surface py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionTitle id="help-title" title={help.title} />
        <Reveal as="ul" className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-3">
          {help.rows.map((r) => (
            <li key={r.key} className="flex flex-col border-t-2 border-fg pt-5">
              <h3 className="text-balance font-sans text-[20px] font-bold leading-snug tracking-[-0.02em] text-fg sm:text-[22px]">{r.who}</h3>
              <p className="mt-3 text-[16px] leading-relaxed text-fg/75">
                {/* keep ranges like $200K–$300K on one line */}
                {r.body.replace(/–/g, "\u2060–\u2060")}
              </p>
              <a href={r.cta.href} className="mt-auto inline-flex min-h-11 items-center self-start pt-3 font-heading text-[15px] font-bold text-accent">
                <span className="ulink">{r.cta.label}</span>
              </a>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
