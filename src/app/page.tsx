import {
  IoArrowForward,
  IoChatbubbles,
  IoChevronForward,
  IoDownloadOutline,
  IoEye,
  IoPeople,
  IoReceipt,
  IoRibbon,
  IoRocket,
  IoServer,
  IoShieldCheckmark,
  IoTime,
  IoTrendingUp,
  IoTrophy,
} from "react-icons/io5";
import Link from "next/link";
import AppIcon from "@/components/AppIcon";
import Arrive from "@/components/Arrive";
import ContactCard from "@/components/ContactCard";
import LinkIcons from "@/components/LinkIcons";
import PlayButton from "@/components/PlayButton";
import Points, { type Point } from "@/components/Points";
import Welcome from "@/components/Welcome";
import {
  bt,
  certificates,
  claudeCertificate,
  help,
  hoursBack,
  human,
  INTRO_READY,
  NAME,
  phData,
  RESUME_FILENAME,
  RESUME_PATH,
  technologies,
} from "@/lib/content";

const phDataPoints: Point[] = [
  { Icon: IoTrendingUp, tile: "[background:var(--i1)]", ...phData.points.growth },
  { Icon: IoReceipt, tile: "[background:var(--i3)]", ...phData.points.billing },
  { Icon: IoTrophy, tile: "[background:var(--i4)]", ...phData.points.award },
];

const btPoints: Point[] = [
  { Icon: IoServer, tile: "[background:var(--i3)]", ...bt.points.changes },
  { Icon: IoRocket, tile: "[background:var(--i2)]", ...bt.points.promoted },
];

// In the order the sentence names them: clients, going live, hours.
const helpIcons = [
  { Icon: IoPeople, tile: "[background:var(--i2)]" },
  { Icon: IoShieldCheckmark, tile: "[background:var(--i1)]" },
  { Icon: IoTime, tile: "[background:var(--i3)]", className: "clock" },
];

const WORKING_DAYS = Array.from({ length: 20 }, (_, day) => day);

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-[520px] px-4 pb-[var(--tail)] lg:grid lg:max-w-[1060px] lg:grid-cols-[var(--panel-w)_1fr] lg:items-start lg:gap-5 lg:px-8 lg:py-[var(--panel-top)]">
      <Welcome />
      <Arrive />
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
            {INTRO_READY && <PlayButton />}
            <a
              href={RESUME_PATH}
              download={RESUME_FILENAME}
              className="press glass inline-flex h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[16px] font-semibold"
            >
              <IoDownloadOutline size={20} aria-hidden />
              Resume
            </a>
          </div>
          <nav aria-label="Contact links" className="mx-auto mt-6 hidden max-w-[258px] lg:block">
            <LinkIcons size={42} />
          </nav>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-2.5 lg:gap-3.5">
        {/* The certificate is the highlight, so it comes first and is the only cream tile. */}
        <a
          href={claudeCertificate.href}
          target="_blank"
          rel="noopener noreferrer"
          className="press widget shine col-span-2 flex items-center gap-3.5 tile-cert p-3.5 lg:gap-4 lg:p-5"
        >
          <AppIcon name="claude" size={54} decorative />
          <span className="min-w-0 flex-1">
            <span className="block text-[min(18px,4.6vw)] font-bold leading-[1.2] tracking-[-0.025em] lg:text-[23px]">
              {claudeCertificate.name}
            </span>
            <span className="mt-1 flex items-center gap-1.5 text-[15px] leading-5 opacity-85">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icons/anthropic.svg" alt="" className="size-4 [filter:var(--cert-mark)]" />
              {claudeCertificate.proof}
            </span>
          </span>
          <IoChevronForward size={18} className="shrink-0" aria-hidden />
        </a>

        <section aria-labelledby="help" className="widget glass shine col-span-2 p-4 lg:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 id="help" className="text-[22px] font-bold leading-7 tracking-[-0.03em] lg:text-[24px]">
              {help.title}
            </h2>
            <div className="flex gap-2" aria-hidden>
              {helpIcons.map(({ Icon, tile, className }) => (
                <span key={tile} className={`app-icon size-[34px] text-white ${tile}`}>
                  <Icon size={20} className={className} />
                </span>
              ))}
            </div>
          </div>
          <p className="mt-1.5 text-[16px] leading-[22px] lg:text-[17px]">{help.text}</p>
        </section>

        <section
          aria-labelledby="phdata"
          className="widget col-span-2 tile-white p-4 text-ink lg:p-5"
        >
          <div className="flex items-center gap-2.5">
            <AppIcon name="phdata" size={42} decorative />
            <div>
              <h2 id="phdata" className="text-[17px] font-bold leading-6 tracking-[-0.015em]">
                {phData.title}
              </h2>
              <p className="text-[15px] leading-5 text-ink-2">{phData.when}</p>
            </div>
          </div>
          <Points items={phDataPoints} className="mt-4 space-y-3.5" />
        </section>

        <section aria-labelledby="technologies" className="widget glass col-span-2 p-4 lg:p-5">
          <h2 id="technologies" className="text-[17px] font-bold leading-6 tracking-[-0.015em]">
            {technologies.title}
          </h2>
          <p className="text-[15px] leading-5 text-on/85">{technologies.where}</p>
          <ul className="mt-3.5 grid grid-cols-4">
            {technologies.items.map(({ icon, name }) => (
              <li key={icon} className="flex flex-col items-center gap-1.5 text-[15px] font-medium leading-5 lg:flex-row lg:gap-2.5 lg:text-[16px]">
                <AppIcon name={icon} size={46} decorative />
                {name}
              </li>
            ))}
          </ul>
        </section>

        <div className="widget flex flex-col gap-3 tile-hours p-4 lg:p-5">
          {/* A month of working days. The 3 lit ones are the time given back. */}
          <div className="grid w-fit grid-cols-10 gap-1" aria-hidden>
            {WORKING_DAYS.map((day) => (
              <span key={day} className={`size-2.5 rounded-[3px] ${day < 3 ? "day bg-[var(--hours-note)]" : "bg-current opacity-20"}`} />
            ))}
          </div>
          <p className="flex-1 text-[15px] leading-5">
            <span className="mb-1 block whitespace-nowrap text-[min(34px,8.2vw)] font-bold leading-9 tracking-[-0.045em]">
              {hoursBack.lead}
              <span className="ml-1 text-[0.54em] tracking-[-0.02em]">{hoursBack.unit}</span>
            </span>
            {hoursBack.rest}
          </p>
          <p className="text-[15px] font-semibold leading-5 text-[var(--hours-note)]">{hoursBack.saved}</p>
        </div>
        <div className="widget flex flex-col gap-3 tile-people p-4 lg:p-5">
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
          className="widget tile-dark col-span-2 p-4 text-white lg:p-5"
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
            Some draft the weekly client update. Others show what&apos;s blocked in Jira.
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
              <p className="text-[15px] leading-5 text-on/85">{bt.when}</p>
            </div>
            <AppIcon name="bt" size={34} decorative />
          </div>
          <Points items={btPoints} className="mt-4 space-y-3.5" />
        </section>

        <section aria-label="More certificates" className="widget glass col-span-2 px-4 lg:px-5">
          <ul className="divide-y divide-on/15">
            {certificates.map((c) => {
              const text = (
                <>
                  <IoRibbon size={22} className="shrink-0" aria-hidden />
                  <span className="flex-1">
                    <span className="block text-[16px] font-semibold leading-5">{c.name}</span>
                    <span className="block text-[15px] leading-5 text-on/85">{c.from}</span>
                  </span>
                </>
              );
              return (
                <li key={c.name}>
                  {c.href ? (
                    <a href={c.href} target="_blank" rel="noopener noreferrer" className="press flex items-center gap-3.5 py-3">
                      {text}
                      <IoChevronForward size={18} className="shrink-0 text-on/60" aria-hidden />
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
