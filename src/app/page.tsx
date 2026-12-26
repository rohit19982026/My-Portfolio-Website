import { IoArrowForward, IoCheckmarkCircle, IoChevronForward, IoDownloadOutline, IoRibbon } from "react-icons/io5";
import Link from "next/link";
import AppIcon from "@/components/AppIcon";
import ContactCard from "@/components/ContactCard";
import LinkIcons from "@/components/LinkIcons";
import PlayButton from "@/components/PlayButton";
import { bt, certificates, claudeCertificate, NAME, phData, RESUME_FILENAME, RESUME_PATH } from "@/lib/content";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-[560px] px-3 pb-[var(--tail)] lg:grid lg:max-w-[1200px] lg:grid-cols-[var(--panel-w)_1fr] lg:items-start lg:gap-5 lg:px-8 lg:py-[var(--panel-top)]">
      {/* The space at the top is held open for the video, which is drawn by IntroPlayer. */}
      <header className="px-2 pb-6 pt-[calc(var(--cam-top)+var(--cam)+16px)] text-center lg:sticky lg:top-[var(--panel-top)] lg:rounded-[36px] lg:p-8 lg:pt-[calc(var(--cam)+52px)] lg:before:pointer-events-none">
        <div className="glass absolute! inset-0 hidden rounded-[36px] lg:block" aria-hidden />
        <div className="relative">
          <h1 className="whitespace-nowrap text-[min(10.4vw,46px)] font-bold leading-[1.1] tracking-[-0.035em] lg:text-[33px]">
            {NAME}
          </h1>
          <p className="mt-1 text-[19px] font-semibold leading-6 lg:text-[18px]">Project Manager at phData</p>
          <p className="mx-auto on-wallpaper mt-2.5 max-w-[23rem] text-[17px] leading-6 lg:text-base">
            I run data and AI projects for US Fortune 500 clients, and build the AI agents that handle the reporting.
          </p>
          <div className="mt-5 flex gap-2.5">
            <PlayButton className="flex-1" />
            <a
              href={RESUME_PATH}
              download={RESUME_FILENAME}
              className="press glass inline-flex h-[50px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full text-[17px] font-semibold"
            >
              <IoDownloadOutline size={20} aria-hidden />
              Resume
            </a>
          </div>
          <nav aria-label="Contact links" className="mx-auto mt-6 hidden max-w-[244px] lg:block">
            <LinkIcons size={50} />
          </nav>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:gap-4">
        {/* The certificate is the highlight, so it is the only warm tile on a blue page. */}
        <a
          href={claudeCertificate.href}
          target="_blank"
          rel="noopener noreferrer"
          className="press widget col-span-2 flex items-center gap-3.5 bg-linear-to-br from-[#fffaf2] to-[#f7dccb] p-4 text-ink shadow-[inset_0_1px_0_#fff,0_12px_32px_-12px_rgb(4_12_40/0.5)] lg:gap-5 lg:p-6"
        >
          <AppIcon name="claude" size={62} decorative />
          <span className="min-w-0 flex-1">
            <span className="block text-[min(19.5px,4.9vw)] font-bold leading-[1.2] tracking-[-0.03em] lg:text-[28px]">
              {claudeCertificate.name}
            </span>
            <span className="mt-1.5 flex items-center gap-1.5 text-[15px] leading-5 text-[#5b4a45]">
              <IoCheckmarkCircle size={18} className="shrink-0 text-clay" aria-hidden />
              {claudeCertificate.proof}
            </span>
          </span>
          <IoChevronForward size={20} className="shrink-0 text-clay" aria-hidden />
        </a>

        <section
          aria-labelledby="phdata"
          className="widget col-span-2 bg-white p-5 text-ink shadow-[0_12px_32px_-12px_rgb(4_12_40/0.5)] lg:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="phdata" className="text-[17px] font-semibold leading-6">
                {phData.title}
              </h2>
              <p className="text-[15px] leading-5 text-ink-2">{phData.when}</p>
            </div>
            <div className="flex gap-2">
              <AppIcon name="snowflake" size={40} />
              <AppIcon name="aws" size={40} />
            </div>
          </div>
          <p className="mt-4 text-[27px] font-bold leading-8 tracking-[-0.03em] lg:text-[32px] lg:leading-9">
            {phData.scope.lead}
          </p>
          <p className="mt-1 text-[17px] leading-6 text-ink-2">{phData.scope.rest}</p>
        </section>

        <div className="widget glass flex flex-col justify-between gap-4 p-5 lg:p-6">
          {/* The ring is drawn to scale. */}
          <svg viewBox="0 0 48 48" className="size-14 -rotate-90 lg:size-16" aria-hidden>
            <circle cx="24" cy="24" r="20" fill="none" strokeWidth="7" className="stroke-white/25" />
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              strokeWidth="7"
              pathLength={100}
              strokeDasharray={`${phData.onTime.percent} 100`}
              className="stroke-[#4fe07a]"
            />
          </svg>
          <p className="text-[15px] leading-5 text-white/90">
            <span className="block text-[30px] font-bold leading-9 tracking-[-0.03em] text-white">
              {phData.onTime.percent}%
            </span>
            {phData.onTime.rest}
          </p>
        </div>
        <div className="widget glass flex flex-col justify-between gap-4 p-5 lg:p-6">
          {/* One tick for each client who stayed. */}
          <div className="flex h-14 items-center gap-1 text-[#4fe07a] lg:h-16" aria-hidden>
            <IoCheckmarkCircle size={34} />
            <IoCheckmarkCircle size={34} />
            <IoCheckmarkCircle size={34} />
          </div>
          <p className="text-[15px] leading-5 text-white/90">
            <span className="block text-[30px] font-bold leading-9 tracking-[-0.03em] text-white">
              {phData.renewed.lead}
            </span>
            {phData.renewed.rest}
          </p>
        </div>

        <section
          aria-labelledby="ai"
          className="widget col-span-2 bg-linear-to-b from-[#23262e] to-[#0c0e13] p-5 shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_12px_32px_-12px_rgb(4_12_40/0.6)] lg:p-6"
        >
          <div className="flex gap-2.5">
            <AppIcon name="claude" size={48} />
            <AppIcon name="claude-code" size={48} />
            <AppIcon name="jira" size={48} />
            <AppIcon name="slack" size={48} />
          </div>
          <h2 id="ai" className="mt-4 text-[27px] font-bold leading-8 tracking-[-0.03em] lg:text-[32px] lg:leading-9">
            15+ AI agents and automations
          </h2>
          <p className="mt-1 text-[17px] leading-6 text-white/90">
            One cut the month-end billing check from 10 hours to under 30 minutes.
          </p>
          <Link
            href="/ai-work"
            className="press mt-5 inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-white px-7 text-[17px] font-semibold text-ink sm:w-auto"
          >
            See my AI work
            <IoArrowForward size={19} aria-hidden />
          </Link>
        </section>

        <section aria-labelledby="bt" className="widget glass col-span-2 flex gap-4 p-5 lg:p-6">
          <AppIcon name="bt" size={48} decorative />
          <div>
            <h2 id="bt" className="text-[17px] font-semibold leading-6">
              {bt.title}
            </h2>
            <p className="text-[15px] leading-5 text-white/90">{bt.when}</p>
            <p className="mt-2 text-[17px] leading-6 text-white/90">
              <span className="font-semibold text-white">{bt.scope.lead}</span> {bt.scope.rest}
            </p>
          </div>
        </section>

        <section aria-label="More certificates" className="widget glass col-span-2 px-5 lg:px-6">
          <ul className="divide-y divide-white/15">
            {certificates.map((c) => {
              const text = (
                <>
                  <IoRibbon size={24} className="shrink-0" aria-hidden />
                  <span className="flex-1">
                    <span className="block text-[17px] font-semibold leading-6">{c.name}</span>
                    <span className="block text-[15px] leading-5 text-white/90">{c.from}</span>
                  </span>
                </>
              );
              return (
                <li key={c.name}>
                  {c.href ? (
                    <a href={c.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 py-3.5">
                      {text}
                      <IoChevronForward size={18} className="shrink-0 text-white/70" aria-hidden />
                    </a>
                  ) : (
                    <div className="flex items-center gap-4 py-3.5">{text}</div>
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
