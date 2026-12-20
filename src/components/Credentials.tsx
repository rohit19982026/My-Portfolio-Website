import { Award, BadgeCheck, ExternalLink, GraduationCap, Wrench } from "lucide-react";
import Reveal from "./ui/Reveal";
import SectionTitle from "./ui/SectionTitle";
import { credentials } from "@/lib/content";

/*
 * Certifications, the award, education and tools in one short band. Each is a
 * fact a reader checks, not a story, so it is laid out to be scanned.
 */
export default function Credentials() {
  const c = credentials;
  return (
    <section id="credentials" aria-labelledby="credentials-title" className="bg-surface-alt py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionTitle id="credentials-title" eyebrow={c.eyebrow} title={c.title} />

        <div className="mt-10 grid gap-4 md:grid-cols-[1.2fr_0.8fr] md:gap-5">
          <Reveal className="rounded-2xl border border-card-border bg-surface p-6 sm:p-7">
            <h3 className="flex items-center gap-2 font-heading text-[12px] font-bold uppercase tracking-[0.14em] text-accent">
              <BadgeCheck size={16} aria-hidden /> Certifications
            </h3>
            <ul className="mt-4 divide-y divide-card-border">
              {c.certs.map((cert) => (
                <li key={cert.name} className="flex items-center justify-between gap-4 py-3 first:pt-0">
                  <span>
                    <span className="block text-[16px] font-semibold leading-snug text-fg">{cert.name}</span>
                    <span className="text-[13.5px] text-fg/55">{cert.issuer}</span>
                  </span>
                  {cert.href && (
                    <a
                      href={cert.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Verify ${cert.name} on Credly (opens in a new tab)`}
                      className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-fg/15 px-3.5 text-[13px] font-semibold text-fg/75 transition-colors hover:border-accent hover:text-accent"
                    >
                      Verify <ExternalLink size={13} aria-hidden />
                    </a>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[13.5px] leading-relaxed text-fg/55">
              <span className="font-semibold text-fg/70">Courses: </span>
              {c.courses.join(" · ")}
            </p>
          </Reveal>

          <div className="grid gap-4 md:gap-5">
            <Reveal delay={80} className="rounded-2xl border border-card-border bg-surface p-6 sm:p-7">
              <h3 className="flex items-center gap-2 font-heading text-[12px] font-bold uppercase tracking-[0.14em] text-accent">
                <Award size={16} aria-hidden /> Recognition
              </h3>
              <p className="mt-3 text-[16px] font-semibold text-fg">{c.award.name}</p>
              <p className="mt-1 text-[14.5px] leading-relaxed text-fg/65">{c.award.note}</p>
            </Reveal>
            <Reveal delay={140} className="rounded-2xl border border-card-border bg-surface p-6 sm:p-7">
              <h3 className="flex items-center gap-2 font-heading text-[12px] font-bold uppercase tracking-[0.14em] text-accent">
                <GraduationCap size={16} aria-hidden /> Education
              </h3>
              <p className="mt-3 text-[16px] font-semibold text-fg">{c.education.name}</p>
              <p className="mt-1 text-[14.5px] text-fg/65">{c.education.place}</p>
            </Reveal>
          </div>
        </div>

        <Reveal className="mt-4 rounded-2xl border border-card-border bg-surface p-6 sm:mt-5 sm:p-7">
          <h3 className="flex items-center gap-2 font-heading text-[12px] font-bold uppercase tracking-[0.14em] text-accent">
            <Wrench size={16} aria-hidden /> Tools
          </h3>
          <dl className="mt-4 space-y-4">
            {c.tools.map((t) => (
              <div key={t.label} className="grid gap-2 sm:grid-cols-[170px_1fr] sm:items-baseline">
                <dt className="text-[14px] font-semibold text-fg/70">{t.label}</dt>
                <dd>
                  <ul className="flex flex-wrap gap-2">
                    {t.items.map((item) => (
                      <li
                        key={item}
                        className="rounded-full border border-fg/12 bg-surface-alt px-3 py-1 text-[13.5px] text-fg/85"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 border-t border-card-border pt-4 text-[14.5px] text-fg/65">{c.side}</p>
        </Reveal>
      </div>
    </section>
  );
}
