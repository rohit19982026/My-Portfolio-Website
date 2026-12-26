"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { BadgeCheck, Download, Play } from "lucide-react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { GITHUB_URL, LINKEDIN_URL, RESUME_FILENAME, RESUME_PATH } from "@/lib/content";
import ExplainerVideo, { type ExplainerHandle } from "./ExplainerVideo";
import HeroPortrait from "./HeroPortrait";

/** Intro stagger slot (see `data-intro` in globals.css). */
const D = (n: number) => ({ "--d": n }) as React.CSSProperties;

const links = [
  { label: "Try my dashboards", href: "#pm-demo" },
  { label: "LinkedIn", href: LINKEDIN_URL, external: true },
  { label: "GitHub", href: GITHUB_URL, external: true },
  { label: "Contact me", href: "#contact" },
];

const certificates = [
  { label: "Claude Certified Architect", href: "https://www.credly.com/badges/a388e87c-806c-4686-ad52-6b0703386abe" },
  { label: "Professional Scrum Master I", href: "https://www.credly.com/badges/dbedad99-3dcb-4d10-b727-53574049235d" },
];

// Every figure is one stated on the resume. Nothing is rounded up.
const results = [
  { value: "95%", label: "of milestones on schedule, on my Snowflake and AWS projects" },
  { value: "$750K+", label: "in follow-on work from three clients who stayed" },
  { value: "Under 30 min", label: "to check a month of billing with my AI agent. It used to take 10 hours." },
  { value: "4–5", label: "projects run at the same time, worth $500K to $2M" },
];

const external = { target: "_blank", rel: "noopener noreferrer" };

/** The first screen works like a video resume: name, role and photo, one bright
 *  button that plays the intro, the resume next to it, then the video. */
export default function Hero() {
  // Desktop depth: as the hero scrolls away its planes separate. The dot
  // texture and portrait (far/mid) trail the page, the headline (near) leads
  // it slightly. Mapped over the hero's own exit so it resolves cleanly, and
  // flat for reduced motion and on phones.
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<ExplainerHandle>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const dotsY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 140]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 110]);
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -36]);

  return (
    <section ref={sectionRef} className="relative overflow-hidden" style={{ background: "var(--color-surface-alt)" }}>
      {/* Faint site-wide dot texture */}
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-40 max-lg:transform-none!"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(140,160,255,0.16) 1px, transparent 1.6px)",
          backgroundSize: "26px 26px",
          y: dotsY,
        }}
        aria-hidden="true"
      />

      {/* z-20: the docked video lives in here and has to stay above the sections that follow */}
      <div className="relative z-20 mx-auto max-w-6xl px-4 pb-14 pt-8 sm:px-6 sm:pb-20 lg:pt-12">
        <div className="grid grid-cols-[1fr_1.1fr] items-center gap-x-[clamp(0.75rem,3vw,2rem)] lg:grid-cols-[1.15fr_1fr] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-12 xl:gap-x-20">
          <motion.div style={{ y: headlineY }} className="max-lg:transform-none!">
            <p
              data-intro="wipe"
              style={D(0)}
              className="mb-[0.9em] font-heading text-[clamp(0.8rem,3.6vw,1.15rem)] font-bold text-accent"
            >
              Rohit Kumar Singh
            </p>
            <h1 className="font-sans">
              <span className="block text-[clamp(1.75rem,8vw,3.4rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-fg lg:text-[clamp(3.4rem,5.8vw,5.6rem)]">
                <span className="intro-line"><span data-intro="rise" style={D(0)}>Technical</span></span>
                <span className="intro-line"><span data-intro="rise" style={D(1)}>Project</span></span>
                <span className="intro-line">
                  <span data-intro="rise" style={D(2)}>
                    Manager<span data-intro="stamp" style={D(5)} className="text-lime">.</span>
                  </span>
                </span>
              </span>
              <span className="mt-[1.1em] block whitespace-nowrap text-[clamp(0.8rem,4vw,1.9rem)] font-medium leading-[1.25] tracking-[-0.01em] text-fg/60 lg:text-[clamp(1.4rem,2.3vw,2.1rem)]">
                <span className="intro-line"><span data-intro="rise" style={D(3)}>Fortune 500 data and</span></span>
                <span className="intro-line"><span data-intro="rise" style={D(4)}><span className="font-semibold text-accent">AI projects</span>, run from</span></span>
                <span className="intro-line"><span data-intro="rise" style={D(5)}>kickoff to go-live.</span></span>
              </span>
            </h1>
          </motion.div>

          <motion.div
            style={{ y: portraitY }}
            className="w-full max-lg:transform-none! lg:row-span-2 lg:max-w-[460px] lg:justify-self-end"
          >
            <div data-intro="arch" className="relative aspect-[5/7] w-full">
              <HeroPortrait />
            </div>
          </motion.div>

          <div className="col-span-2 mt-6 lg:col-span-1 lg:mt-8">
            <div data-intro="wipe" style={D(6)} className="flex flex-wrap gap-3">
              <a
                href="#intro"
                onClick={() => videoRef.current?.playWithSound()}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-pill bg-lime px-5 font-heading text-[14px] font-bold text-ink transition hover:brightness-95 sm:flex-none sm:px-7"
              >
                <Play size={16} fill="currentColor" aria-hidden /> Play my intro
              </a>
              <a
                href={RESUME_PATH}
                download={RESUME_FILENAME}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-pill border-2 border-fg/25 px-5 font-heading text-[14px] font-bold text-fg transition hover:border-accent hover:text-accent sm:flex-none sm:px-7"
              >
                <Download size={16} aria-hidden /> Resume
              </a>
            </div>

            <p data-intro="wipe" style={D(7)} className="mt-6 max-w-[540px] text-[15px] leading-[1.6] text-fg/65 lg:text-[17px]">
              I run <span className="font-semibold text-accent">four or five projects</span> at a time at{" "}
              <span className="font-semibold text-fg">phData</span>, and own the scope, dates and budget on each one. The{" "}
              <span className="font-semibold text-accent">AI agents</span> I built draft the weekly status and check the
              monthly billing.
            </p>

            <ul data-intro="wipe" style={D(8)} className="mt-5 flex flex-wrap gap-2">
              {links.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    {...(l.external ? external : {})}
                    className="inline-flex min-h-11 items-center rounded-pill border border-fg/15 bg-card px-4 text-[13.5px] font-medium text-fg/80 transition-colors hover:border-accent hover:text-accent"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>

            <ul data-intro="wipe" style={D(9)} className="mt-3 flex flex-wrap gap-x-5" aria-label="Certificates on Credly">
              {certificates.map((c) => (
                <li key={c.label}>
                  <a
                    href={c.href}
                    {...external}
                    className="inline-flex min-h-11 items-center gap-1.5 text-[13.5px] text-fg/70 underline decoration-fg/25 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                  >
                    <BadgeCheck size={16} className="text-accent" aria-hidden /> {c.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 lg:mt-14">
          <ExplainerVideo ref={videoRef} />
        </div>

        <dl
          className="mt-10 grid grid-cols-2 overflow-hidden rounded-2xl border bg-card lg:mt-14 lg:grid-cols-4"
          style={{ borderColor: "var(--color-card-border)" }}
        >
          {results.map((r, i) => (
            <div
              key={r.value}
              style={{ borderColor: "var(--color-card-border)" }}
              className={`flex flex-col-reverse justify-end p-4 sm:p-6 ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
            >
              <dt className="mt-2 text-[13px] leading-snug text-fg/65 sm:text-[14px]">{r.label}</dt>
              <dd className="whitespace-nowrap font-heading text-[clamp(1.25rem,5.6vw,2rem)] font-bold leading-none tracking-tight text-fg lg:text-[1.75rem]">
                {r.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
