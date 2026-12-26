import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import Link from "next/link";
import ContactCard from "@/components/ContactCard";
import { bt, certificates, phData, RESUME_FILENAME, RESUME_PATH } from "@/lib/content";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-[1184px] px-3 lg:px-8">
      <div className="mx-auto max-w-[560px] lg:mx-0 lg:max-w-none lg:pr-[calc(var(--shape-w)+72px)]">
        {/* The space the video starts in is held open below the name on a phone. */}
        <header className="pt-[var(--name-top)] text-center text-white max-lg:h-[var(--hero-h)] lg:text-left">
          <p className="h-[30px] text-[17px] font-medium leading-6 text-white/85 lg:h-10 lg:text-[22px] lg:leading-8">
            Project Manager at phData
          </p>
          <h1 className="text-[length:var(--name)] font-semibold leading-none tracking-[-0.045em]">
            <span className="block">Rohit</span> <span className="block whitespace-nowrap">Kumar Singh</span>
          </h1>
        </header>

        <div className="grid grid-cols-2 gap-3 pb-[var(--tail)] lg:mt-10 lg:gap-4 lg:pb-16">
          <section className="card col-span-2 p-5 lg:p-7">
            <p className="text-xl font-semibold leading-7 tracking-[-0.015em] lg:text-2xl lg:leading-8">
              I run data and AI projects for US Fortune 500 clients, and build the AI agents that handle the reporting.
            </p>
            <a
              href={RESUME_PATH}
              download={RESUME_FILENAME}
              className="press mt-5 inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-night px-6 text-[17px] font-semibold text-white hover:bg-night-2 sm:w-auto"
            >
              <Download size={18} strokeWidth={2} aria-hidden />
              Download resume
            </a>
          </section>

          <section aria-labelledby="phdata" className="contents">
            <div className="card col-span-2 p-5 lg:p-7">
              <h2 id="phdata" className="text-[17px] font-semibold leading-6">
                {phData.title}
              </h2>
              <p className="text-[15px] leading-5 text-ink-2">{phData.when}</p>
              <p className="mt-4 text-[28px] font-semibold leading-8 tracking-[-0.025em] lg:text-[34px] lg:leading-10">
                {phData.scope.lead}
              </p>
              <p className="mt-1 text-[17px] leading-6 text-ink-2">{phData.scope.rest}</p>
            </div>
            <div className="card flex flex-col justify-between gap-4 p-5 lg:p-7">
              {/* The ring is drawn to scale. */}
              <svg viewBox="0 0 48 48" className="size-14 -rotate-90 lg:size-16" aria-hidden>
                <circle cx="24" cy="24" r="20" fill="none" strokeWidth="7" className="stroke-ink/12" />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  fill="none"
                  strokeWidth="7"
                  pathLength={100}
                  strokeDasharray={`${phData.onTime.percent} 100`}
                  className="stroke-sun"
                />
              </svg>
              <p className="text-[15px] leading-5 text-ink-2">
                <span className="block text-[28px] font-semibold leading-8 tracking-[-0.025em] text-ink">
                  {phData.onTime.percent}%
                </span>
                {phData.onTime.rest}
              </p>
            </div>
            <div className="card flex flex-col justify-between gap-4 p-5 lg:p-7">
              {/* One disc for each client. */}
              <div className="flex h-14 items-center lg:h-16" aria-hidden>
                <span className="size-9 rounded-full bg-ink" />
                <span className="-ml-2.5 size-9 rounded-full bg-[#5c6a8a] ring-2 ring-[#e9edf5]" />
                <span className="-ml-2.5 size-9 rounded-full bg-[#a3adc2] ring-2 ring-[#e9edf5]" />
              </div>
              <p className="text-[15px] leading-5 text-ink-2">
                <span className="block text-[28px] font-semibold leading-8 tracking-[-0.025em] text-ink">
                  {phData.renewed.lead}
                </span>
                {phData.renewed.rest}
              </p>
            </div>
          </section>

          <section aria-labelledby="ai" className="col-span-2 rounded-[28px] bg-night/80 p-5 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),inset_0_0_0_0.5px_rgb(255_255_255/0.22)] lg:p-7">
            <h2 id="ai" className="text-[28px] font-semibold leading-8 tracking-[-0.025em] lg:text-[34px] lg:leading-10">
              15+ AI agents and automations
            </h2>
            <p className="mt-1 text-[17px] leading-6 text-white/80">
              One cut the month-end billing check from 10 hours to under 30 minutes.
            </p>
            <Link
              href="/ai-work"
              className="press mt-5 inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-white px-6 text-[17px] font-semibold text-ink sm:w-auto"
            >
              See my AI work
              <ArrowRight size={18} strokeWidth={2} aria-hidden />
            </Link>
          </section>

          <section aria-labelledby="bt" className="card col-span-2 p-5 lg:p-7">
            <h2 id="bt" className="text-[17px] font-semibold leading-6">
              {bt.title}
            </h2>
            <p className="text-[15px] leading-5 text-ink-2">{bt.when}</p>
            <p className="mt-3 text-[17px] leading-6 text-ink-2">
              <span className="font-semibold text-ink">{bt.scope.lead}</span> {bt.scope.rest}
            </p>
          </section>

          <section aria-labelledby="certificates" className="card col-span-2 px-5 pb-2 pt-5 lg:px-7 lg:pt-7">
            <h2 id="certificates" className="text-[17px] font-semibold leading-6">
              Certificates
            </h2>
            <ul className="mt-1 divide-y divide-ink/10">
              {certificates.map((c) => {
                const text = (
                  <span>
                    <span className="block text-[17px] leading-6">{c.name}</span>
                    <span className="block text-[15px] leading-5 text-ink-2">{c.from}</span>
                  </span>
                );
                return (
                  <li key={c.name}>
                    {c.href ? (
                      <a
                        href={c.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-4 py-3"
                      >
                        {text}
                        <ArrowUpRight size={18} strokeWidth={2} className="shrink-0 text-ink-2" aria-hidden />
                      </a>
                    ) : (
                      <div className="py-3">{text}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="col-span-2">
            <ContactCard />
          </div>
        </div>
      </div>
    </div>
  );
}
