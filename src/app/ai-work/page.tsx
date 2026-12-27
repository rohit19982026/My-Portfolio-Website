import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { IoArrowForward, IoChevronBack } from "react-icons/io5";
import AppIcon from "@/components/AppIcon";
import Arrive from "@/components/Arrive";
import ContactCard from "@/components/ContactCard";
import { accountDashboard, agents, dashboards } from "@/lib/content";

export const metadata: Metadata = {
  title: "AI work",
  description: "The AI agents, dashboards and store Rohit Kumar Singh has built, in one short page.",
};

export default function AiWork() {
  return (
    <div className="mx-auto w-full max-w-[560px] px-4 pb-[var(--tail)] pt-[calc(12px+env(safe-area-inset-top))] sm:max-w-[880px] lg:px-8 lg:pb-28 lg:pt-8">
      <Arrive />
      <Link
        href="/"
        aria-label="Back to the home page"
        className="press glass glass-clear grid size-11 place-items-center rounded-full"
      >
        <IoChevronBack size={22} className="-translate-x-px" aria-hidden />
      </Link>

      <header className="on-wallpaper px-2 pb-6 pt-6 lg:pb-10 lg:pt-8">
        <AppIcon name="claude" size={56} />
        <h1 className="mt-4 text-[40px] font-bold leading-none tracking-[-0.04em] lg:text-[60px]">AI work</h1>
        <p className="mt-3 max-w-[36rem] text-[17px] leading-6 text-on/85 lg:text-xl lg:leading-7">
          A lot of project work is reports, checks and looking for things. I&apos;ve built 15+ agents and automations for that part, mostly with Claude and Glean, and 100 to 150 colleagues use them.
        </p>
      </header>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:gap-3.5">
        <section aria-labelledby="account" className="widget tile-white p-4 text-ink sm:col-span-2 lg:p-5">
          <h2 id="account" className="text-[20px] font-bold leading-6 tracking-[-0.025em]">
            {accountDashboard.more.title}
          </h2>
          <p className="mt-1 max-w-[40rem] text-[16px] leading-[22px] text-ink-2">{accountDashboard.more.text}</p>
          <p className="mt-2 max-w-[40rem] text-[16px] font-medium leading-[22px]">{accountDashboard.more.result}</p>
          <a href={accountDashboard.href} target="_blank" rel="noopener noreferrer" className="press mt-4 block">
            <Image
              src={accountDashboard.image}
              alt=""
              width={1280}
              height={800}
              sizes="(min-width: 640px) 800px, 88vw"
              className="w-full rounded-2xl shadow-[0_0_0_0.5px_rgb(var(--shade)/0.18),0_8px_20px_-10px_rgb(var(--shade)/0.35)]"
            />
            <span className="mt-3 flex items-center gap-2 text-[17px] font-semibold leading-6">
              Try the sample
              <IoArrowForward size={18} className="-rotate-45 text-ink-2" aria-hidden />
            </span>
            <span className="block text-[15px] leading-5 text-ink-2">All names and numbers in it are made up.</span>
          </a>
        </section>

        <section aria-labelledby="billing" className="widget tile-white p-4 text-ink sm:col-span-2 lg:p-5">
          <h2 id="billing" className="text-[20px] font-bold leading-6 tracking-[-0.025em]">
            Month-end billing review
          </h2>
          <p className="mt-1 max-w-[36rem] text-[16px] leading-[22px] text-ink-2">
            Runs 17 checks on timesheets, billing rates and project setup, then lists what to fix.
          </p>
          {/* Bar lengths are to scale: 30 minutes is 5% of 10 hours. */}
          <dl className="mt-5 space-y-4">
            <div>
              <dt className="text-[15px] leading-5 text-ink-2">
                By hand, <span className="font-semibold text-ink">10 hours</span>
              </dt>
              <dd className="bar mt-1.5 h-3.5 rounded-full bg-ink/20" aria-hidden />
            </div>
            <div>
              <dt className="text-[15px] leading-5 text-ink-2">
                With the agent, <span className="font-semibold text-ink">under 30 minutes</span>
              </dt>
              <dd className="bar mt-1.5 h-3.5 w-[5%] rounded-full bg-green" aria-hidden />
            </div>
          </dl>
        </section>

        {agents.map((a) => (
          <section key={a.name} className="widget glass p-4 lg:p-5">
            <div className="flex min-h-9 items-center justify-between gap-3">
              <h2 className="text-[18px] font-bold leading-6 tracking-[-0.02em]">{a.name}</h2>
              <div className="flex gap-2">
                {a.tools.map((t) => (
                  <AppIcon key={t} name={t} size={32} />
                ))}
              </div>
            </div>
            <p className="mt-2 text-[16px] leading-[22px] text-on/85">{a.does}</p>
          </section>
        ))}

        <section aria-labelledby="dashboards" className="widget tile-white p-4 text-ink sm:col-span-2 lg:p-5">
          <h2 id="dashboards" className="text-[20px] font-bold leading-6 tracking-[-0.025em]">
            Two more dashboards to try
          </h2>
          <p className="mt-1 text-[16px] leading-[22px] text-ink-2">
            Working copies of the ones I use. All names and numbers in them are made up.
          </p>
          <ul className="mt-5 grid gap-6 sm:grid-cols-2 sm:gap-4">
            {dashboards.map((d) => (
              <li key={d.name}>
                <a href={d.href} target="_blank" rel="noopener noreferrer" className="press block">
                  <Image
                    src={d.image}
                    alt=""
                    width={1280}
                    height={800}
                    sizes="(min-width: 640px) 400px, 88vw"
                    className="w-full rounded-2xl shadow-[0_0_0_0.5px_rgb(var(--shade)/0.18),0_8px_20px_-10px_rgb(var(--shade)/0.35)]"
                  />
                  <span className="mt-3 flex items-start justify-between gap-3">
                    <span>
                      <span className="block text-[17px] font-semibold leading-6">{d.name}</span>
                      <span className="block text-[15px] leading-5 text-ink-2">{d.does}</span>
                    </span>
                    <IoArrowForward size={18} className="mt-[3px] shrink-0 -rotate-45 text-ink-2" aria-hidden />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="store"
          className="widget tile-dark p-4 text-white sm:col-span-2 lg:p-5"
        >
          <div className="flex gap-2.5">
            <AppIcon name="claude-code" size={40} />
            <AppIcon name="supabase" size={40} />
            <AppIcon name="vercel" size={40} />
          </div>
          <h2 id="store" className="mt-4 text-[20px] font-bold leading-6 tracking-[-0.025em]">
            Online store
          </h2>
          <p className="mt-1 max-w-[36rem] text-[16px] leading-[22px] text-white/80">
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
