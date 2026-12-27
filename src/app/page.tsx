import {
  IoArrowForward,
  IoChevronForward,
  IoDownloadOutline,
  IoLocationSharp,
  IoMail,
  IoReceipt,
  IoRibbon,
  IoRocket,
  IoServer,
  IoTrendingUp,
  IoTrophy,
} from "react-icons/io5";
import Image from "next/image";
import Link from "next/link";
import AppIcon from "@/components/AppIcon";
import Arrive from "@/components/Arrive";
import ContactCard from "@/components/ContactCard";
import LinkIcons from "@/components/LinkIcons";
import PlayButton from "@/components/PlayButton";
import Points, { type Point } from "@/components/Points";
import {
  accountDashboard,
  bt,
  certificates,
  claudeCertificate,
  EMAIL,
  hoursBack,
  INTRO_READY,
  NAME,
  phData,
  profile,
  RESUME_FILENAME,
  RESUME_PATH,
  technologies,
} from "@/lib/content";

const phDataPoints: Point[] = [
  { Icon: IoTrendingUp, tile: "[background:var(--i1)]", ...phData.points.growth },
  { Icon: IoRocket, tile: "[background:var(--i2)]", ...phData.points.promoted },
  { Icon: IoReceipt, tile: "[background:var(--i3)]", ...phData.points.billing },
  { Icon: IoTrophy, tile: "[background:var(--i4)]", ...phData.points.award },
];

const btPoints: Point[] = [
  { Icon: IoServer, tile: "[background:var(--i3)]", ...bt.points.changes },
  { Icon: IoRocket, tile: "[background:var(--i2)]", ...bt.points.promoted },
];

/** What the account dashboard reads from. */
const sources = ["zoom", "slack", "drive", "salesforce", "jira"] as const;

const WORKING_DAYS = Array.from({ length: 20 }, (_, day) => day);

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-[520px] px-4 pb-[var(--tail)] lg:grid lg:max-w-[1060px] lg:grid-cols-[var(--panel-w)_1fr] lg:items-start lg:gap-5 lg:px-8 lg:py-[var(--panel-top)]">
      <Arrive />
      {/* The space at the top is held open for the video, which is drawn by IntroPlayer. */}
      <header className="px-1 pb-6 pt-[calc(var(--cam-top)+var(--cam)+16px)] text-center lg:sticky lg:top-[var(--panel-top)] lg:rounded-[32px] lg:p-7 lg:pt-[calc(var(--cam)+52px)] lg:before:pointer-events-none">
        <div className="glass absolute! inset-0 hidden rounded-[32px] lg:block" aria-hidden />
        <div className="relative">
          <h1 className="whitespace-nowrap text-[min(10vw,42px)] font-bold leading-[1.1] tracking-[-0.035em] lg:text-[30px]">
            {NAME}
          </h1>
          <p className="mt-1 text-balance text-[min(19px,4.9vw)] font-semibold leading-6 lg:text-[17px]">{profile.title}</p>
          <p className="mx-auto on-wallpaper mt-2 max-w-[23rem] text-pretty text-[16px] leading-[22px] lg:text-[15px]">
            {profile.text}
          </p>
          <dl className="mt-4 flex justify-center divide-x divide-on/20 lg:-mx-3">
            {profile.facts.map(({ value, label }) => (
              <div key={label} className="flex flex-1 flex-col-reverse justify-end whitespace-nowrap px-2">
                <dt className="text-[14px] leading-[18px] text-on/85 lg:text-[13px]">{label}</dt>
                <dd className="text-[min(19px,4.9vw)] font-bold leading-6 tracking-[-0.03em] lg:text-[17px]">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mx-auto mt-3.5 max-w-[23rem] text-pretty text-[15px] leading-5">
            <IoLocationSharp size={16} className="-mt-[3px] mr-1 inline" aria-hidden />
            <span className="font-semibold">{profile.place}.</span> {profile.hours}
          </p>
          <div className="mt-4 flex justify-center gap-2.5">
            {INTRO_READY ? (
              <PlayButton />
            ) : (
              <a
                href={`mailto:${EMAIL}`}
                className="press inline-flex h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[var(--btn)] px-5 text-[16px] font-semibold text-[var(--btn-ink)]"
              >
                <IoMail size={18} aria-hidden />
                Email me
              </a>
            )}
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
              <p className="text-[15px] leading-5 text-ink-2">
                <span className="inline-block">{phData.what}</span> <span className="inline-block">{phData.when}</span>
              </p>
            </div>
          </div>
          <Points items={phDataPoints} className="mt-4 space-y-3.5" />
        </section>

        <section aria-labelledby="account" className="widget tile-dark shine col-span-2 overflow-hidden text-white lg:flex">
          <div className="p-4 lg:w-[56%] lg:p-5">
            <div className="flex gap-2" aria-hidden>
              {sources.map((name) => (
                <AppIcon key={name} name={name} size={32} decorative />
              ))}
            </div>
            <h2 id="account" className="mt-3 text-balance text-[22px] font-bold leading-[26px] tracking-[-0.03em] lg:text-[24px] lg:leading-7">
              {accountDashboard.home.title}
            </h2>
            <p className="mt-1.5 text-[16px] leading-[22px] text-white/90">{accountDashboard.home.text}</p>
            <a
              href={accountDashboard.href}
              target="_blank"
              rel="noopener noreferrer"
              className="press mt-3.5 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-[16px] font-semibold text-ink"
            >
              Try the sample
              <IoArrowForward size={18} className="-rotate-45" aria-hidden />
            </a>
          </div>
          {/* A computer has room for a look at it. */}
          <div className="relative hidden flex-1 lg:block">
            <Image
              src={accountDashboard.image}
              alt=""
              fill
              sizes="300px"
              className="rounded-tl-2xl object-cover object-left-top [inset:36px_0_0_8px]!"
            />
          </div>
        </section>

        <section aria-labelledby="hours" className="widget tile-hours col-span-2 p-4 lg:p-5">
          {/* A month of working days. 10 hours is one full day and a quarter of the next. */}
          <div className="grid w-fit grid-cols-10 gap-1" aria-hidden>
            {WORKING_DAYS.map((day) => (
              <span key={day} className={`size-2.5 overflow-hidden rounded-[3px] ${day < 2 ? "day" : ""} bg-white/20`}>
                {day < 2 && <span className={`block h-full bg-[var(--hours-note)] ${day === 1 ? "w-1/4" : ""}`} />}
              </span>
            ))}
          </div>
          <h2 id="hours" className="mt-3 text-balance text-[22px] font-bold leading-[26px] tracking-[-0.03em] lg:text-[24px] lg:leading-7">
            {hoursBack.title}
          </h2>
          <p className="mt-1.5 text-[16px] leading-[22px]">{hoursBack.text}</p>
          <p className="mt-1 text-[16px] font-semibold leading-[22px] text-[var(--hours-note)]">{hoursBack.saved}</p>
          <Link
            href="/ai-work"
            className="press mt-3.5 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-[16px] font-semibold text-ink"
          >
            See my AI work
            <IoArrowForward size={18} aria-hidden />
          </Link>
        </section>

        {/* The certificate is the highlight, so it is the only cream tile. */}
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

        {certificates.map(({ name, from, href }) => {
          const className = "widget glass flex items-start gap-2 p-3.5 lg:items-center lg:gap-3 lg:px-5";
          const text = (
            <>
              <IoRibbon size={20} className="shrink-0" aria-hidden />
              <span className="flex-1">
                <span className="block text-[15px] font-semibold leading-5">{name}</span>
                <span className="block text-[15px] leading-5 text-on/85">{from}</span>
              </span>
              {href && <IoChevronForward size={16} className="hidden shrink-0 text-on/60 lg:block" aria-hidden />}
            </>
          );
          return href ? (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" className={`press ${className}`}>
              {text}
            </a>
          ) : (
            <div key={name} className={className}>
              {text}
            </div>
          );
        })}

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

        <section aria-labelledby="technologies" className="widget glass col-span-2 p-4 lg:p-5">
          <h2 id="technologies" className="text-[17px] font-bold leading-6 tracking-[-0.015em]">
            {technologies.title}
          </h2>
          <ul className="mt-3.5 grid grid-cols-5 lg:flex lg:justify-between">
            {technologies.items.map(({ icon, name }) => (
              <li key={icon} className="flex flex-col items-center gap-1.5 text-[min(15px,3.6vw)] font-medium leading-5 lg:flex-row lg:gap-2 lg:text-[15px]">
                <AppIcon name={icon} size={44} decorative />
                {name}
              </li>
            ))}
          </ul>
        </section>

        <div className="col-span-2">
          <ContactCard />
        </div>
      </div>
    </div>
  );
}
