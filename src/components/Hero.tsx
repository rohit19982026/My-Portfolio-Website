"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/useReducedMotion";
import Script from "next/script";
import { Briefcase, MessageCircle } from "lucide-react";
import ToolsPanel from "./ToolsPanel";
import HeroPortrait from "./HeroPortrait";
import ValueSnapshot from "./ValueSnapshot";
import AiCover from "./AiCover";
import ExplainerVideo from "./ExplainerVideo";

/** Intro stagger slot (see `data-intro` in globals.css). */
const D = (n: number) => ({ "--d": n }) as React.CSSProperties;

const NAVY = "var(--color-surface-alt)";
const CARD_BG = "var(--color-card)";
const CARD_BORDER = "var(--color-card-border)";

// Credly's public badge-sharing embed — a fixed-size (150x270) iframe
// that embed.js swaps the div for once it loads. The script only needs
// to be included once per page; it scans the whole DOM for matching
// data-share-badge-id divs, so this single component instance covers
// both the desktop and mobile badge placements below.
function CredlyBadge({ badgeId }: { badgeId: string }) {
  return (
    <div
      className="inline-flex flex-col items-center gap-2 rounded-2xl p-3 shrink-0"
      style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}
    >
      <p className="font-heading text-[9px] font-bold uppercase tracking-[0.14em] text-accent whitespace-nowrap">
        Verified Credential
      </p>
      <div
        data-iframe-width="150"
        data-iframe-height="270"
        data-share-badge-id={badgeId}
        data-share-badge-host="https://www.credly.com"
      />
    </div>
  );
}

export default function Hero() {
  // Desktop depth: as the hero scrolls away its planes separate. The dot
  // texture and portrait (far/mid) trail the page, the headline (near) leads
  // it slightly. Mapped over the hero's own exit so it resolves cleanly, and
  // flat for reduced motion. The phone hero below has no scroll parallax.
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const dotsY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 140]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 110]);
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -36]);

  return (
    <section ref={sectionRef} className="relative overflow-hidden pt-[64px]" style={{ background: NAVY }}>
      {/* Faint site-wide dot texture */}
      <motion.div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(140,160,255,0.16) 1px, transparent 1.6px)",
          backgroundSize: "26px 26px",
          y: dotsY,
        }}
        aria-hidden="true"
      />

      {/* Desktop hero (lg and up). Its top part is the same design as the
          phone and tablet hero below (headline, subtitle, arch portrait),
          just scaled up; underneath it keeps a roomier layout for the
          capability strip, cards, pipeline and tools. The block pulls back
          the section's pt-[64px] with -mt-16 because the navbar is sticky,
          not fixed, and already takes its own space. */}
      <div
        className="hidden lg:block max-w-6xl mx-auto px-6 -mt-16 pt-10 pb-20 relative z-10"
      >
        <AiCover />
        <div className="grid grid-cols-[1.15fr_1fr] items-start gap-x-12 xl:gap-x-20">
          {/* Same hero as the phone and tablet layout: tight Inter headline
              with the lime full stop, the quieter two-tone line under it,
              and the arch portrait. Only the scale changes here. */}
          <motion.div style={{ y: headlineY }}>
            <h1 className="font-sans">
              <span
                className="block font-extrabold tracking-[-0.035em] leading-[1.02] text-fg"
                style={{ fontSize: "clamp(3.4rem, 5.8vw, 5.6rem)" }}
              >
                <span className="intro-line"><span data-intro="rise" style={D(0)}>Technical</span></span>
                <span className="intro-line"><span data-intro="rise" style={D(1)}>Project</span></span>
                <span className="intro-line">
                  <span data-intro="rise" style={D(2)}>
                    Manager<span data-intro="stamp" style={D(5)} className="text-lime">.</span>
                  </span>
                </span>
              </span>
              <span
                className="mt-[1.1em] block font-medium leading-[1.25] tracking-[-0.01em] text-fg/60"
                style={{ fontSize: "clamp(1.4rem, 2.3vw, 2.1rem)" }}
              >
                <span className="intro-line"><span data-intro="rise" style={D(3)}>Fortune 500 data and</span></span>
                <span className="intro-line"><span data-intro="rise" style={D(4)}><span className="font-semibold text-accent">AI projects</span>, run from</span></span>
                <span className="intro-line"><span data-intro="rise" style={D(5)}>kickoff to go-live.</span></span>
              </span>
            </h1>

            <p
              data-intro="wipe"
              style={D(7)}
              className="mt-8 mb-7 max-w-[540px] text-[17px] leading-[1.6] text-fg/65"
            >
              I run <span className="text-accent font-semibold">four or five projects</span> at a time at{" "}
              <span className="text-fg font-semibold">phData</span>, and own the scope, dates and budget on each one.
              The <span className="text-accent font-semibold">AI agents</span> I built draft the weekly status and
              check the monthly billing.
            </p>

            <div data-intro="wipe" style={D(8)} className="flex flex-row flex-wrap items-start gap-3">
              <a
                href="#experience"
                className="inline-flex items-center justify-center gap-2 rounded-pill bg-lime text-ink font-heading font-bold text-[13px] px-6 py-3.5 hover:brightness-95 transition"
              >
                <Briefcase size={15} /> My Experience
              </a>
              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 rounded-pill border-2 border-fg/25 text-fg font-heading font-bold text-[13px] px-6 py-3.5 hover:border-accent hover:text-accent transition"
              >
                <MessageCircle size={15} /> Contact Me
              </a>
              <p className="basis-full pt-2 font-heading text-[10px] font-bold uppercase tracking-[0.16em] text-fg/55">
                Click a badge to check it on Credly
              </p>
              <CredlyBadge badgeId="a388e87c-806c-4686-ad52-6b0703386abe" />
              <CredlyBadge badgeId="dbedad99-3dcb-4d10-b727-53574049235d" />
            </div>
          </motion.div>

          <motion.div style={{ y: portraitY }} className="w-full max-w-[460px] justify-self-end">
            <div data-intro="arch" className="relative aspect-[5/7] w-full">
              <HeroPortrait />
            </div>
          </motion.div>
        </div>

        <div className="mt-14">
          <ExplainerVideo />
        </div>

        <div className="mt-16">
          <ValueSnapshot />
        </div>


        <div data-flow="dev" className="mt-12 lg:mt-16">
          <ToolsPanel />
        </div>
      </div>

      {/* Mobile-only hero — leaner, icon/pointer-driven reference design:
          badge, punchy 2-line headline, ring-glow photo with 4 floating
          badges, a capability tile strip, two checklist cards, a
          condensed automation pipeline, impact stats, a trusted-by logo
          strip, and the tools row. Genuinely different content from
          desktop above, not a restyle of it. */}
      <div className="lg:hidden">
        <div
          // The section itself carries pt-[64px] (originally sized to clear
          // a fixed navbar) but the navbar is `sticky`, not `fixed` — it
          // already occupies its own space in normal flow, so that padding
          // is pure dead space stacked on top of the navbar's real height.
          // Left alone for desktop (untouched, out of scope here), but
          // mobile pulls it back out with a negative margin so the headline
          // sits right under the header instead of ~90px below it.
          //
          // Badge pill carries location + availability, not a restatement
          // of the role title the headline already leads with directly
          // below it.
          className="max-w-6xl mx-auto px-4 sm:px-6 -mt-16 pt-9 pb-14 sm:pb-16 relative z-10"
        >
          <AiCover />
          <div className="grid grid-cols-[1fr_1.1fr] items-center gap-x-[clamp(0.75rem,3vw,2rem)]">
            <h1 className="font-sans">
              <span
                className="block font-extrabold tracking-[-0.035em] leading-[1.02] text-fg"
                style={{ fontSize: "clamp(1.75rem, 8vw, 3.4rem)" }}
              >
                <span className="intro-line"><span data-intro="rise" style={D(0)}>Technical</span></span>
                <span className="intro-line"><span data-intro="rise" style={D(1)}>Project</span></span>
                <span className="intro-line">
                  <span data-intro="rise" style={D(2)}>
                    Manager<span data-intro="stamp" style={D(5)} className="text-lime">.</span>
                  </span>
                </span>
              </span>
              <span
                className="mt-[1.1em] block whitespace-nowrap font-medium leading-[1.25] tracking-[-0.01em] text-fg/60"
                style={{ fontSize: "clamp(0.8rem, 4vw, 1.9rem)" }}
              >
                <span className="intro-line"><span data-intro="rise" style={D(3)}>Fortune 500 data and</span></span>
                <span className="intro-line"><span data-intro="rise" style={D(4)}><span className="font-semibold text-accent">AI projects</span>, run from</span></span>
                <span className="intro-line"><span data-intro="rise" style={D(5)}>kickoff to go-live.</span></span>
              </span>
            </h1>

            <div data-intro="arch" className="relative aspect-[5/7] w-full">
              <HeroPortrait />
            </div>
          </div>

          <div className="mt-6">
            <ExplainerVideo />
          </div>

          <p
            data-intro="wipe"
            style={{ ...D(7), fontSize: "clamp(13.5px, 3.6vw, 15px)" }}
            className="leading-[1.6] text-fg/65 mt-5 mb-6"
          >
            I run <span className="text-accent font-semibold">four or five projects</span> at a time at{" "}
              <span className="text-fg font-semibold">phData</span>, and own the scope, dates and budget on each one.
              The <span className="text-accent font-semibold">AI agents</span> I built draft the weekly status and
              check the monthly billing.
          </p>

          <div data-intro="wipe" style={D(8)} className="flex flex-row flex-wrap items-start gap-3 mb-8">
            <a
              href="#experience"
              className="inline-flex items-center justify-center gap-2 rounded-pill bg-lime text-ink font-heading font-bold text-[13px] px-6 py-3.5 hover:brightness-95 transition"
            >
              <Briefcase size={15} /> My Experience
            </a>
            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-2 rounded-pill border-2 border-fg/25 text-fg font-heading font-bold text-[13px] px-6 py-3.5 hover:border-accent hover:text-accent transition"
            >
              <MessageCircle size={15} /> Contact Me
            </a>
            <p className="basis-full pt-2 font-heading text-[10px] font-bold uppercase tracking-[0.16em] text-fg/55">
              Click a badge to check it on Credly
            </p>
            <CredlyBadge badgeId="a388e87c-806c-4686-ad52-6b0703386abe" />
            <CredlyBadge badgeId="dbedad99-3dcb-4d10-b727-53574049235d" />
          </div>

          <div className="mb-10">
            <ValueSnapshot />
          </div>

          <div data-flow="dev" className="mt-2">
            <ToolsPanel />
          </div>
        </div>
      </div>

      <Script src="https://cdn.credly.com/assets/utilities/embed.js" strategy="lazyOnload" />
    </section>
  );
}
