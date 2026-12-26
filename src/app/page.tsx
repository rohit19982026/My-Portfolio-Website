import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import ContactLine from "@/components/ContactLine";
import IntroCard from "@/components/IntroCard";
import { certificates, jobs } from "@/lib/content";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-[1080px] px-3 pt-10 sm:px-6 lg:pt-20">
      <article className="rounded-3xl bg-card shadow-card">
        <IntroCard />

        <div className="grid gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[1fr_360px] lg:gap-16 lg:px-12 lg:py-12">
          <section aria-labelledby="experience">
            <h2 id="experience" className="text-xl font-semibold">
              Experience
            </h2>
            <div className="mt-5 space-y-8">
              {jobs.map((job) => (
                <div key={job.company}>
                  <h3 className="text-[17px] font-semibold leading-6">
                    {job.role}, {job.company}
                  </h3>
                  <p className="text-sm leading-5 text-ink-2">
                    {job.dates} · {job.place}
                  </p>
                  <ul className="mt-3 space-y-3">
                    {job.results.map((r) => (
                      <li key={r.lead} className="border-l-2 border-line pl-4 text-base leading-6 text-ink-2">
                        <span className="font-semibold text-ink">{r.lead}</span> {r.rest}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <div className="lg:pt-16">
            <section aria-labelledby="ai" className="rounded-2xl bg-raised p-5 lg:p-6">
              <h2 id="ai" className="text-xl font-semibold">
                AI work
              </h2>
              <p className="mt-2 text-base leading-6 text-ink-2">
                I&apos;ve built <span className="font-semibold text-ink">15+ agents and automations</span>. One cut the
                month-end billing check from 10 hours to under 30 minutes.
              </p>
              <Link
                href="/ai-work"
                className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-navy px-5 text-base font-medium text-on-navy transition-colors duration-200 hover:bg-navy-2"
              >
                See my AI work
                <ArrowRight size={18} strokeWidth={1.5} aria-hidden />
              </Link>
            </section>
          </div>

          <section aria-labelledby="certificates" className="lg:col-span-2">
            <h2 id="certificates" className="text-xl font-semibold">
              Certificates
            </h2>
            <ul className="mt-2 divide-y divide-line lg:mt-4 lg:grid lg:grid-cols-3 lg:gap-x-12 lg:divide-y-0">
              {certificates.map((c) => {
                const text = (
                  <span>
                    <span className="block text-base leading-6">{c.name}</span>
                    <span className="block text-sm leading-5 text-ink-2">{c.from}</span>
                  </span>
                );
                return (
                  <li key={c.name} className="lg:border-t lg:border-line">
                    {c.href ? (
                      <a
                        href={c.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-4 py-3"
                      >
                        {text}
                        <ArrowUpRight
                          size={18}
                          strokeWidth={1.5}
                          className="shrink-0 text-ink-2 transition-colors duration-200 group-hover:text-ink"
                          aria-hidden
                        />
                      </a>
                    ) : (
                      <div className="py-3">{text}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </article>
      <ContactLine />
    </div>
  );
}
