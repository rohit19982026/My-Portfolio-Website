import {
  IoArrowForward,
  IoChevronForward,
  IoDownloadOutline,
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
import Figures from "@/components/Figures";
import JobHeader from "@/components/JobHeader";
import LinkIcons from "@/components/LinkIcons";
import PlayButton from "@/components/PlayButton";
import Points, { type Point } from "@/components/Points";
import {
  accountDashboard,
  bt,
  certificates,
  claudeCertificate,
  dashboardSourceNames,
  dashboardSources,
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
  { Icon: IoReceipt, tile: "[background:var(--i3)]", ...phData.points.billing },
  { Icon: IoRocket, tile: "[background:var(--i2)]", ...phData.points.promoted },
  { Icon: IoTrophy, tile: "[background:var(--i4)]", ...phData.points.award },
];

const btPoints: Point[] = [
  { Icon: IoServer, tile: "[background:var(--i3)]", ...bt.points.changes },
  { Icon: IoRocket, tile: "[background:var(--i2)]", ...bt.points.promoted },
];

const certificateIcons = ["[background:var(--i3)]", "[background:var(--i1)]"];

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
          <p className="mx-auto on-wallpaper mt-1.5 max-w-[20rem] text-balance text-[17px] leading-[23px] text-on/85 lg:text-[15px] lg:leading-[21px]">
            {profile.text}
          </p>
          {/* One card, as in Contacts. The computer's panel is glass already, so there it has no glass of its own. */}
          <div className="relative mt-4 px-4 pb-1.5 pt-3 lg:mt-5 lg:p-0">
            <div className="widget glass absolute! inset-0 lg:hidden" aria-hidden />
            <div className="relative">
              <dl className="-mx-2 flex justify-center divide-x-[0.5px] divide-on/30 pb-3">
                {profile.facts.map(({ value, label }) => (
                  <div key={label} className="flex flex-1 flex-col-reverse justify-end whitespace-nowrap px-1">
                    <dt className="text-[min(14px,3.7vw)] leading-[18px] text-on/80 lg:text-[12px]">{label}</dt>
                    <dd className="text-[min(20px,4.9vw)] font-bold leading-6 tracking-[-0.035em] lg:text-[16px]">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <dl className="text-left text-[min(15px,3.95vw)] leading-5 lg:text-[13px]">
                {profile.details.map(({ label, value }) => (
                  <div key={label} className="flex gap-2 border-t-[0.5px] border-on/20 py-2 lg:py-1.5">
                    <dt className="w-[4.1em] shrink-0 text-on/75">{label}</dt>
                    <dd className="font-semibold tracking-[-0.01em]">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5 lg:mt-4">
            {INTRO_READY ? (
              <PlayButton />
            ) : (
              <a
                href={`mailto:${EMAIL}`}
                className="press inline-flex h-[50px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[var(--btn)] text-[17px] font-semibold text-[var(--btn-ink)] lg:h-11 lg:text-[15px]"
              >
                <IoMail size={19} aria-hidden />
                Email me
              </a>
            )}
            <a
              href={RESUME_PATH}
              download={RESUME_FILENAME}
              className="press glass inline-flex h-[50px] items-center justify-center gap-2 whitespace-nowrap rounded-full text-[17px] font-semibold lg:h-11 lg:text-[15px]"
            >
              <IoDownloadOutline size={21} aria-hidden />
              Resume
            </a>
          </div>
          <nav aria-label="Contact links" className="mx-auto mt-5 hidden max-w-[258px] lg:block">
            <LinkIcons size={42} />
          </nav>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-2.5 lg:gap-3.5">
        <section
          aria-labelledby="phdata"
          className="widget col-span-2 tile-white px-4 pb-1 pt-4 text-ink lg:px-5 lg:pb-2 lg:pt-5"
        >
          <JobHeader id="phdata" icon="phdata" title={phData.title} lines={[phData.what, phData.when]} />
          <Points items={phDataPoints} className="mt-1.5" />
        </section>

        <section aria-labelledby="account" className="widget tile-dark shine col-span-2 overflow-hidden text-white lg:flex">
          <div className="p-4 lg:w-[56%] lg:p-5">
            <div className="flex gap-2" role="img" aria-label={dashboardSourceNames}>
              {dashboardSources.map((name) => (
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
          {/* A look at it. A phone shows the row with the counts, a computer the top of the page. */}
          <div className="relative ml-4 h-[80px] overflow-hidden rounded-tl-xl lg:ml-2 lg:mt-9 lg:h-auto lg:flex-1 lg:rounded-tl-2xl" aria-hidden>
            <Image
              src={accountDashboard.image}
              alt=""
              width={1600}
              height={1000}
              sizes="620px"
              className="absolute left-[-8px] top-[-194px] w-[620px] max-w-none lg:left-0 lg:top-0"
            />
          </div>
        </section>

        <section aria-labelledby="hours" className="widget tile-hours col-span-2 p-4 lg:p-5">
          <h2 id="hours" className="text-balance text-[22px] font-bold leading-[26px] tracking-[-0.03em] lg:text-[24px] lg:leading-7">
            {hoursBack.title}
          </h2>
          <p className="mt-1.5 text-[16px] leading-[22px]">{hoursBack.text}</p>
          <Figures rows={hoursBack.figures} className="mt-3 [&_dd]:text-[var(--hours-note)]" />
          <Link
            href="/ai-work"
            className="press mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-[16px] font-semibold text-ink"
          >
            See my AI work
            <IoArrowForward size={18} aria-hidden />
          </Link>
        </section>

        {/* One list, as in Settings. The Claude certificate leads it, so its row is larger. */}
        <section aria-label="Certificates" className="widget shine tile-cert col-span-2 px-4 lg:px-5">
          <a
            href={claudeCertificate.href}
            target="_blank"
            rel="noopener noreferrer"
            className="press flex items-center gap-3 py-3.5"
          >
            <AppIcon name="claude" size={46} decorative />
            <span className="min-w-0 flex-1">
              <span className="block text-balance text-[min(18px,4.6vw)] font-bold leading-[22px] tracking-[-0.02em] lg:text-[20px]">
                {claudeCertificate.name}
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 text-[15px] leading-5 opacity-80">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icons/anthropic.svg" alt="" className="size-4 [filter:var(--cert-mark)]" />
                {claudeCertificate.proof}
              </span>
            </span>
            <IoChevronForward size={18} className="shrink-0 opacity-50" aria-hidden />
          </a>
          {certificates.map(({ name, from, href }, i) => {
            const row = (
              <>
                <span className="grid w-[46px] shrink-0 place-items-center">
                  <span className={`app-icon size-[30px] text-white ${certificateIcons[i]}`} aria-hidden>
                    <IoRibbon size={17} />
                  </span>
                </span>
                <span className="flex min-h-14 min-w-0 flex-1 items-center gap-3 border-t-[0.5px] border-current/20 py-2">
                  <span className="flex-1">
                    <span className="block text-[16px] font-semibold leading-[21px]">{name}</span>
                    <span className="block text-[15px] leading-5 opacity-80">{from}</span>
                  </span>
                  {href && <IoChevronForward size={18} className="shrink-0 opacity-50" aria-hidden />}
                </span>
              </>
            );
            return href ? (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="press flex items-center gap-3">
                {row}
              </a>
            ) : (
              <div key={name} className="flex items-center gap-3">
                {row}
              </div>
            );
          })}
        </section>

        <section aria-labelledby="bt" className="widget glass col-span-2 px-4 pb-1 pt-4 lg:px-5 lg:pb-2 lg:pt-5">
          <JobHeader id="bt" icon="bt" title={bt.title} lines={[bt.what, bt.when]} />
          <Points items={btPoints} className="mt-1.5" />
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
