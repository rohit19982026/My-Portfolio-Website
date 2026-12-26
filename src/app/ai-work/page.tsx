import { ArrowUpRight, ChevronLeft, ClipboardList, FolderPlus, GitBranch, Sun } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ContactCard from "@/components/ContactCard";
import { agents, dashboards } from "@/lib/content";

export const metadata: Metadata = {
  title: "AI work",
  description: "The AI agents, dashboards and store Rohit Kumar Singh has built, in one short page.",
};

const icons = { status: ClipboardList, setup: FolderPlus, standup: Sun, tracker: GitBranch };

export default function AiWork() {
  return (
    <div className="mx-auto w-full max-w-[560px] px-3 pb-[var(--tail)] pt-[calc(12px+env(safe-area-inset-top))] sm:max-w-[960px] lg:px-8 lg:pb-28 lg:pt-8">
      <Link
        href="/"
        aria-label="Back to the home page"
        className="press card grid size-11 place-items-center rounded-full!"
      >
        <ChevronLeft size={22} strokeWidth={2} className="-translate-x-px" aria-hidden />
      </Link>

      <header className="px-2 pb-6 pt-5 text-white lg:pb-10 lg:pt-8">
        <h1 className="text-[52px] font-semibold leading-none tracking-[-0.045em] lg:text-[88px]">AI work</h1>
        <p className="mt-3 max-w-[36rem] text-[17px] leading-6 text-white/85 lg:text-xl lg:leading-7">
          I&apos;ve built 15+ agents and automations, mostly with Claude and Glean. They save an estimated $200K to $300K.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:gap-4">
        <section aria-labelledby="billing" className="card p-5 sm:col-span-2 lg:p-7">
          <h2 id="billing" className="text-[22px] font-semibold leading-7 tracking-[-0.02em]">
            Month-end billing review
          </h2>
          <p className="mt-1 max-w-[36rem] text-[17px] leading-6 text-ink-2">
            Runs 17 checks on timesheets, billing rates and project setup, then lists what to fix.
          </p>
          {/* Bar lengths are to scale: 30 minutes is 5% of 10 hours. */}
          <dl className="mt-5 space-y-4">
            <div>
              <dt className="text-[15px] leading-5 text-ink-2">
                By hand, <span className="font-semibold text-ink">10 hours</span>
              </dt>
              <dd className="mt-1.5 h-3.5 rounded-full bg-ink/20" aria-hidden />
            </div>
            <div>
              <dt className="text-[15px] leading-5 text-ink-2">
                With the agent, <span className="font-semibold text-ink">under 30 minutes</span>
              </dt>
              <dd className="mt-1.5 h-3.5 w-[5%] rounded-full bg-sun" aria-hidden />
            </div>
          </dl>
        </section>

        {agents.map((a) => {
          const Icon = icons[a.icon];
          return (
            <section key={a.name} className="card p-5 lg:p-7">
              <h2 className="flex items-center gap-2.5 text-[17px] font-semibold leading-6">
                <Icon size={20} strokeWidth={2} className="shrink-0" aria-hidden />
                {a.name}
              </h2>
              <p className="mt-2 text-[17px] leading-6 text-ink-2">{a.does}</p>
            </section>
          );
        })}

        <section aria-labelledby="dashboards" className="card p-5 sm:col-span-2 lg:p-7">
          <h2 id="dashboards" className="text-[22px] font-semibold leading-7 tracking-[-0.02em]">
            Dashboards you can open
          </h2>
          <p className="mt-1 text-[17px] leading-6 text-ink-2">
            Working copies of the ones I use. All names and numbers in them are made up.
          </p>
          <ul className="mt-5 grid gap-6 sm:grid-cols-3 sm:gap-4">
            {dashboards.map((d) => (
              <li key={d.name}>
                <a href={d.href} target="_blank" rel="noopener noreferrer" className="press block">
                  <Image
                    src={d.image}
                    alt=""
                    width={1280}
                    height={800}
                    sizes="(min-width: 640px) 290px, 88vw"
                    className="w-full rounded-2xl shadow-[0_0_0_0.5px_rgb(14_26_52/0.18),0_8px_20px_-10px_rgb(14_26_52/0.35)]"
                  />
                  <span className="mt-3 flex items-start justify-between gap-3">
                    <span>
                      <span className="block text-[17px] font-semibold leading-6">{d.name}</span>
                      <span className="block text-[15px] leading-5 text-ink-2">{d.does}</span>
                    </span>
                    <ArrowUpRight size={18} strokeWidth={2} className="mt-[3px] shrink-0 text-ink-2" aria-hidden />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="store" className="card p-5 sm:col-span-2 lg:p-7">
          <h2 id="store" className="text-[22px] font-semibold leading-7 tracking-[-0.02em]">
            Online store
          </h2>
          <p className="mt-1 max-w-[36rem] text-[17px] leading-6 text-ink-2">
            A live shop with a product catalog, checkout and its own domain. I built it with Claude Code, Supabase and
            Vercel.
          </p>
        </section>

        <div className="sm:col-span-2">
          <ContactCard />
        </div>
      </div>
    </div>
  );
}
