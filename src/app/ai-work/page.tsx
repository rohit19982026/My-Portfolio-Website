import { ArrowLeft, ArrowUpRight, ClipboardList, FolderPlus, GitBranch, Sun } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ContactLine from "@/components/ContactLine";
import IconLinks from "@/components/IconLinks";
import { agents, dashboards, NAME } from "@/lib/content";

export const metadata: Metadata = {
  title: "AI work",
  description: "The AI agents, dashboards and store Rohit Kumar Singh has built, in one short page.",
};

const icons = { status: ClipboardList, setup: FolderPlus, standup: Sun, tracker: GitBranch };

export default function AiWork() {
  return (
    <div className="mx-auto w-full max-w-[1080px] px-3 pt-3 sm:px-6 lg:pt-8">
      <Link href="/" className="inline-flex min-h-11 items-center gap-2 px-2 text-base text-ink-2 hover:text-ink">
        <ArrowLeft size={18} strokeWidth={1.5} aria-hidden />
        {NAME}
      </Link>

      <article className="mt-2 rounded-3xl bg-card shadow-card">
        <header className="rounded-t-3xl bg-navy px-5 pb-8 pt-8 text-on-navy sm:px-8 lg:px-12 lg:py-12">
          <h1 className="text-[34px] font-semibold leading-[1.05] tracking-[-0.02em] [font-stretch:88%] lg:text-[56px]">
            AI work
          </h1>
          <p className="mt-3 max-w-[36rem] text-base leading-6 text-on-navy-2 lg:text-lg lg:leading-7">
            I&apos;ve built 15+ agents and automations, mostly with Claude and Glean. They save an estimated $200K to
            $300K.
          </p>

          <div className="mt-8 border-t border-on-navy/10 pt-6">
            <h2 className="text-[17px] font-semibold leading-6">Month-end billing review</h2>
            <p className="mt-1 max-w-[36rem] text-base leading-6 text-on-navy-2">
              Runs 17 checks on timesheets, billing rates and project setup, then lists what to fix.
            </p>
            {/* Bar lengths are to scale: 30 minutes is 5% of 10 hours. */}
            <dl className="mt-5 space-y-4">
              <div>
                <dt className="text-sm leading-5 text-on-navy-2">
                  By hand, <span className="font-semibold text-on-navy">10 hours</span>
                </dt>
                <dd className="mt-1 h-3 rounded bg-on-navy/20" aria-hidden />
              </div>
              <div>
                <dt className="text-sm leading-5 text-on-navy-2">
                  With the agent, <span className="font-semibold text-on-navy">under 30 minutes</span>
                </dt>
                <dd className="mt-1 h-3 w-[5%] rounded bg-lime" aria-hidden />
              </div>
            </dl>
          </div>
        </header>

        <div className="space-y-12 px-5 py-8 sm:px-8 lg:space-y-16 lg:px-12 lg:py-12">
          <section aria-labelledby="agents">
            <h2 id="agents" className="text-xl font-semibold">
              Other agents
            </h2>
            <ul className="mt-5 grid gap-6 sm:grid-cols-2 sm:gap-x-12 sm:gap-y-8">
              {agents.map((a) => {
                const Icon = icons[a.icon];
                return (
                  <li key={a.name} className="flex gap-4">
                    <Icon size={18} strokeWidth={1.5} className="mt-[3px] shrink-0 text-ink-2" aria-hidden />
                    <div>
                      <h3 className="text-[17px] font-semibold leading-6">{a.name}</h3>
                      <p className="mt-1 text-base leading-6 text-ink-2">{a.does}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="dashboards">
            <h2 id="dashboards" className="text-xl font-semibold">
              Dashboards you can open
            </h2>
            <p className="mt-1 text-base leading-6 text-ink-2">
              Working copies of the ones I use. All names and numbers in them are made up.
            </p>
            <ul className="mt-5 grid gap-6 sm:grid-cols-3">
              {dashboards.map((d) => (
                <li key={d.name}>
                  <a href={d.href} target="_blank" rel="noopener noreferrer" className="group block">
                    <Image
                      src={d.image}
                      alt=""
                      width={1280}
                      height={800}
                      sizes="(min-width: 640px) 320px, 92vw"
                      className="w-full rounded-xl border border-line"
                    />
                    <span className="mt-3 flex items-start justify-between gap-3">
                      <span>
                        <span className="block text-[17px] font-semibold leading-6">{d.name}</span>
                        <span className="block text-sm leading-5 text-ink-2">{d.does}</span>
                      </span>
                      <ArrowUpRight
                        size={18}
                        strokeWidth={1.5}
                        className="mt-[3px] shrink-0 text-ink-2 transition-colors duration-200 group-hover:text-ink"
                        aria-hidden
                      />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="store">
            <h2 id="store" className="text-xl font-semibold">
              Online store
            </h2>
            <p className="mt-1 max-w-[36rem] text-base leading-6 text-ink-2">
              A live shop with a product catalog, checkout and its own domain. I built it with Claude Code, Supabase and
              Vercel.
            </p>
          </section>
        </div>

        <div className="rounded-b-3xl bg-navy px-5 py-3 text-on-navy sm:px-8 lg:px-12">
          <IconLinks />
        </div>
      </article>
      <ContactLine />
    </div>
  );
}
