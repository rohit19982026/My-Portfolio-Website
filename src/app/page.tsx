import {
  IoArrowForward,
  IoCalendar,
  IoChatbubbles,
  IoChevronForward,
  IoDownloadOutline,
  IoEye,
  IoMegaphone,
  IoPeople,
  IoRibbon,
  IoShieldCheckmark,
  IoTrendingUp,
  IoTrophy,
} from "react-icons/io5";
import Link from "next/link";
import AppIcon from "@/components/AppIcon";
import ContactCard from "@/components/ContactCard";
import LinkIcons from "@/components/LinkIcons";
import PlayButton from "@/components/PlayButton";
import Points, { type Point } from "@/components/Points";
import {
  bt,
  certificates,
  claudeCertificate,
  hoursBack,
  human,
  NAME,
  phData,
  RESUME_FILENAME,
  RESUME_PATH,
} from "@/lib/content";

const phDataPoints: Point[] = [
  { Icon: IoPeople, tile: "bg-linear-to-b from-[#8d67f2] to-[#5a34c8]", text: phData.points.clients },
  { Icon: IoCalendar, tile: "bg-linear-to-b from-[#ff9d3d] to-[#e8590c]", text: phData.points.deadlines },
  { Icon: IoShieldCheckmark, tile: "bg-linear-to-b from-[#2fc7a4] to-[#0b8a78]", text: phData.points.risks },
  { Icon: IoTrophy, tile: "bg-linear-to-b from-[#ffc93c] to-[#e09400]", text: phData.points.award },
];

const btPoints: Point[] = [
  { Icon: IoTrendingUp, tile: "bg-linear-to-b from-[#2fc7a4] to-[#0b8a78]", text: bt.points.promoted },
  { Icon: IoMegaphone, tile: "bg-linear-to-b from-[#ff9d3d] to-[#e8590c]", text: bt.points.voice },
];

const WORKING_DAYS = Array.from({ length: 20 }, (_, day) => day);

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-[520px] px-4 pb-[var(--tail)] lg:grid lg:max-w-[1060px] lg:grid-cols-[var(--panel-w)_1fr] lg:items-start lg:gap-5 lg:px-8 lg:py-[var(--panel-top)]">
      {/* The space at the top is held open for the video, which is drawn by IntroPlayer. */}
      <header className="px-1 pb-6 pt-[calc(var(--cam-top)+var(--cam)+16px)] text-center lg:sticky lg:top-[var(--panel-top)] lg:rounded-[32px] lg:p-7 lg:pt-[calc(var(--cam)+52px)] lg:before:pointer-events-none">
        <div className="glass absolute! inset-0 hidden rounded-[32px] lg:block" aria-hidden />
        <div className="relative">
          <h1 className="whitespace-nowrap text-[min(10vw,42px)] font-bold leading-[1.1] tracking-[-0.035em] lg:text-[30px]">
            {NAME}
          </h1>
          <p className="mt-1 text-[19px] font-semibold leading-6 lg:text-[18px]">Project Manager at phData</p>
          <p className="mx-auto on-wallpaper mt-2.5 max-w-[23rem] text-[17px] leading-6 lg:text-base">
            I run data and AI projects for US Fortune 500 clients, and build the AI agents that handle the reporting.
          </p>
          <div className="mt-5 flex justify-center gap-2.5">
            <PlayButton />
            <a
              href={RESUME_PATH}
              download={RESUME_FILENAME}
              className="press glass inline-flex h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[16px] font-semibold"
            >
              <IoDownloadOutline size={20} aria-hidden />
              Resume
            </a>
          </div>
          <nav aria-label="Contact links" className="mx-auto mt-6 hidden max-w-[232px] lg:block">
            <LinkIcons size={46} />
          </nav>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-2.5 lg:gap-3.5">
        {/* The certificate is the highlight, so it comes first and is the only cream tile. */}
        <a
          href={claudeCertificate.href}
          target="_blank"
          rel="noopener noreferrer"
          className="press widget col-span-2 flex items-center gap-3.5 bg-linear-to-br from-[#fffaf0] to-[#ffdcc2] p-3.5 text-ink shadow-[inset_0_1px_0_#fff,0_12px_32px_-12px_rgb(var(--shade)/0.5)] lg:gap-4 lg:p-5"
        >
          <AppIcon name="claude" size={54} decorative />
          <span className="min-w-0 flex-1">
            <span className="block text-[min(18px,4.6vw)] font-bold leading-[1.2] tracking-[-0.025em] lg:text-[23px]">
              {claudeCertificate.name}
            </span>
            <span className="mt-1 flex items-center gap-1.5 text-[15px] leading-5 text-[#5b4a45]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icons/anthropic.svg" alt="" className="size-4" />
              {claudeCertificate.proof}
            </span>
          </span>
          <IoChevronForward size={18} className="shrink-0 text-clay" aria-hidden />
        </a>

        <section
          aria-labelledby="phdata"
          className="widget col-span-2 bg-white p-4 text-ink shadow-[0_12px_32px_-12px_rgb(var(--shade)/0.5)] lg:p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="phdata" className="text-[17px] font-bold leading-6 tracking-[-0.015em]">
                {phData.title}
              </h2>
              <p className="text-[15px] leading-5 text-ink-2">{phData.when}</p>
            </div>
            <div className="flex gap-1.5">
              <AppIcon name="claude" size={34} />
              <AppIcon name="snowflake" size={34} />
              <AppIcon name="aws" size={34} />
            </div>
          </div>
          <Points items={phDataPoints} className="mt-3.5 lg:grid lg:grid-cols-2 lg:gap-x-5 lg:gap-y-3 lg:space-y-0" />
        </section>

        <div className="widget flex flex-col gap-3 bg-linear-to-br from-[#6d45dc] to-[#3d209c] p-4 shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_12px_32px_-12px_rgb(var(--shade)/0.5)] lg:p-5">
          {/* A month of working days. The 3 lit ones are the time given back. */}
          <div className="grid w-fit grid-cols-10 gap-1" aria-hidden>
            {WORKING_DAYS.map((day) => (
              <span key={day} className={`size-2.5 rounded-[3px] ${day < 3 ? "bg-[#ffd84d]" : "bg-white/25"}`} />
            ))}
          </div>
          <p className="flex-1 text-[15px] leading-5 text-white">
            <span className="mb-1 block whitespace-nowrap text-[min(34px,8.2vw)] font-bold leading-9 tracking-[-0.045em]">
              {hoursBack.lead}
              <span className="ml-1 text-[0.54em] tracking-[-0.02em]">{hoursBack.unit}</span>
            </span>
            {hoursBack.rest}
          </p>
          <p className="text-[15px] font-semibold leading-5 text-[#ffe27a]">{hoursBack.saved}</p>
        </div>
        <div className="widget flex flex-col gap-3 bg-linear-to-br from-[#ffd95a] to-[#ffae2e] p-4 text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_12px_32px_-12px_rgb(var(--shade)/0.5)] lg:p-5">
          {/* People, negotiation, an outside view. */}
          <div className="flex h-6 items-center gap-2.5" aria-hidden>
            <IoPeople size={26} />
            <IoChatbubbles size={24} />
            <IoEye size={26} />
          </div>
          <p className="flex-1 text-[15px] leading-5">
            <span className="mb-1.5 block text-[24px] font-bold leading-[26px] tracking-[-0.035em]">{human.lead}</span>
            {human.rest}
          </p>
          <p className="text-[15px] font-semibold leading-5">{human.learned}</p>
        </div>

        <section
          aria-labelledby="ai"
          className="widget col-span-2 bg-linear-to-b from-[#22302c] to-[#0a1210] p-4 shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_12px_32px_-12px_rgb(var(--shade)/0.6)] lg:p-5"
        >
          <div className="flex gap-2">
            <AppIcon name="claude" size={40} />
            <AppIcon name="claude-code" size={40} />
            <AppIcon name="jira" size={40} />
            <AppIcon name="slack" size={40} />
          </div>
          <h2 id="ai" className="mt-3 text-[22px] font-bold leading-7 tracking-[-0.03em] lg:text-[24px]">
            15+ AI agents and automations
          </h2>
          <p className="mt-0.5 text-[16px] leading-[22px] text-white/90">
            One cut the month-end billing check from 10 hours to under 30 minutes.
          </p>
          <Link
            href="/ai-work"
            className="press mt-3.5 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-[16px] font-semibold text-ink"
          >
            See my AI work
            <IoArrowForward size={18} aria-hidden />
          </Link>
        </section>

        <section aria-labelledby="bt" className="widget glass col-span-2 p-4 lg:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="bt" className="text-[17px] font-bold leading-6 tracking-[-0.015em]">
                {bt.title}
              </h2>
              <p className="text-[15px] leading-5 text-white/90">{bt.when}</p>
            </div>
            <AppIcon name="bt" size={34} decorative />
          </div>
          <Points items={btPoints} className="mt-3.5 lg:grid lg:grid-cols-2 lg:gap-x-5 lg:space-y-0" />
        </section>

        <section aria-label="More certificates" className="widget glass col-span-2 px-4 lg:px-5">
          <ul className="divide-y divide-white/15">
            {certificates.map((c) => {
              const text = (
                <>
                  <IoRibbon size={22} className="shrink-0" aria-hidden />
                  <span className="flex-1">
                    <span className="block text-[16px] font-semibold leading-5">{c.name}</span>
                    <span className="block text-[15px] leading-5 text-white/90">{c.from}</span>
                  </span>
                </>
              );
              return (
                <li key={c.name}>
                  {c.href ? (
                    <a href={c.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3.5 py-3">
                      {text}
                      <IoChevronForward size={18} className="shrink-0 text-white/70" aria-hidden />
                    </a>
                  ) : (
                    <div className="flex items-center gap-3.5 py-3">{text}</div>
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
  );
}
