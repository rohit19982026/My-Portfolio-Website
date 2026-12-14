"use client";

import { motion } from "framer-motion";
import Script from "next/script";
import { Briefcase, MessageCircle } from "lucide-react";
import ToolsPanel from "./ToolsPanel";
import HeroPortrait from "./HeroPortrait";
import ValueSnapshot from "./ValueSnapshot";

const EASE = [0.16, 1, 0.3, 1] as const;

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
} as const;

const fadeBlurUp = {
  hidden: { opacity: 0, y: 22, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.65, ease: EASE },
  },
} as const;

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
  return (
    <section className="relative overflow-hidden pt-[64px]" style={{ background: NAVY }}>
      {/* Faint site-wide dot texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(140,160,255,0.16) 1px, transparent 1.6px)",
          backgroundSize: "26px 26px",
        }}
        aria-hidden="true"
      />

      {/* Desktop hero (lg and up). Its top part is the same design as the
          phone and tablet hero below (headline, subtitle, arch portrait),
          just scaled up; underneath it keeps a roomier layout for the
          capability strip, cards, pipeline and tools. The block pulls back
          the section's pt-[64px] with -mt-16 because the navbar is sticky,
          not fixed, and already takes its own space. */}
      <motion.div
        initial="hidden"
        animate="show"
        variants={container}
        className="hidden lg:block max-w-6xl mx-auto px-6 -mt-16 pt-10 pb-20 relative z-10"
      >
        <div className="grid grid-cols-[1.15fr_1fr] items-start gap-x-12 xl:gap-x-20">
          {/* Same hero as the phone and tablet layout: tight Inter headline
              with the lime full stop, the quieter two-tone line under it,
              and the arch portrait. Only the scale changes here. */}
          <div>
            <motion.h1 variants={fadeBlurUp} className="font-sans">
              <span
                className="block font-extrabold tracking-[-0.035em] leading-[1.02] text-fg"
                style={{ fontSize: "clamp(3.4rem, 5.8vw, 5.6rem)" }}
              >
                Technical
                <br />
                Project
                <br />
                Manager<span className="text-lime">.</span>
              </span>
              <span
                className="mt-[1.1em] block font-medium leading-[1.25] tracking-[-0.01em] text-fg/60"
                style={{ fontSize: "clamp(1.4rem, 2.3vw, 2.1rem)" }}
              >
                Data, analytics, and
                <br />
                <span className="font-semibold text-accent">AI programs</span> for
                <br />
                enterprise clients.
              </span>
            </motion.h1>

            <motion.p
              variants={fadeBlurUp}
              className="mt-8 mb-7 max-w-[540px] text-[17px] leading-[1.6] text-fg/65"
            >
              I run <span className="text-accent font-semibold">data and AI programs</span> for US Fortune 500
              clients at <span className="text-fg font-semibold">phData</span>, usually four or five at once.
              Along the way I&apos;ve built the <span className="text-accent font-semibold">agents</span> that
              take the repetitive reporting off my plate.
            </motion.p>

            <motion.div variants={fadeBlurUp} className="flex flex-row flex-wrap items-start gap-3">
              <a
                href="#experience"
                className="inline-flex items-center justify-center gap-2 rounded-pill bg-lime text-ink font-heading font-bold text-[13px] px-6 py-3.5 hover:brightness-95 transition"
              >
                <Briefcase size={15} /> View My Work
              </a>
              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 rounded-pill border-2 border-fg/25 text-fg font-heading font-bold text-[13px] px-6 py-3.5 hover:border-accent hover:text-accent transition"
              >
                <MessageCircle size={15} /> Let&apos;s Talk
              </a>
              <p className="basis-full pt-2 font-heading text-[10px] font-bold uppercase tracking-[0.16em] text-fg/55">
                My certification credentials via Credly
              </p>
              <CredlyBadge badgeId="a388e87c-806c-4686-ad52-6b0703386abe" />
              <CredlyBadge badgeId="dbedad99-3dcb-4d10-b727-53574049235d" />
            </motion.div>
          </div>

          <motion.div variants={fadeBlurUp} className="relative aspect-[5/7] w-full max-w-[460px] justify-self-end">
            <HeroPortrait variant="mobile" />
          </motion.div>
        </div>

        <motion.div variants={fadeBlurUp} className="mt-16">
          <ValueSnapshot />
        </motion.div>


        <div className="mt-12 lg:mt-16">
          <ToolsPanel />
        </div>
      </motion.div>

      {/* Mobile-only hero — leaner, icon/pointer-driven reference design:
          badge, punchy 2-line headline, ring-glow photo with 4 floating
          badges, a capability tile strip, two checklist cards, a
          condensed automation pipeline, impact stats, a trusted-by logo
          strip, and the tools row. Genuinely different content from
          desktop above, not a restyle of it. */}
      <div className="lg:hidden">
        <motion.div
          initial="hidden"
          animate="show"
          variants={container}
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
          <div className="grid grid-cols-[1fr_1.1fr] items-center gap-x-[clamp(0.75rem,3vw,2rem)]">
            <motion.h1 variants={fadeBlurUp} className="font-sans">
              <span
                className="block font-extrabold tracking-[-0.035em] leading-[1.02] text-fg"
                style={{ fontSize: "clamp(1.75rem, 8vw, 3.4rem)" }}
              >
                Technical
                <br />
                Project
                <br />
                Manager<span className="text-lime">.</span>
              </span>
              <span
                className="mt-[1.1em] block whitespace-nowrap font-medium leading-[1.25] tracking-[-0.01em] text-fg/60"
                style={{ fontSize: "clamp(0.8rem, 4vw, 1.9rem)" }}
              >
                Data, analytics, and
                <br />
                <span className="font-semibold text-accent">AI programs</span> for
                <br />
                enterprise clients.
              </span>
            </motion.h1>

            <motion.div variants={fadeBlurUp} className="relative aspect-[5/7] w-full">
              <HeroPortrait variant="mobile" />
            </motion.div>
          </div>

          <motion.p
            variants={fadeBlurUp}
            className="leading-[1.6] text-fg/65 mt-5 mb-6"
            style={{ fontSize: "clamp(13.5px, 3.6vw, 15px)" }}
          >
            I run <span className="text-accent font-semibold">data and AI programs</span> for US Fortune 500
            clients at <span className="text-fg font-semibold">phData</span>, usually four or five at once.
            Along the way I&apos;ve built the <span className="text-accent font-semibold">agents</span> that
            take the repetitive reporting off my plate.
          </motion.p>

          <motion.div variants={fadeBlurUp} className="flex flex-row flex-wrap items-start gap-3 mb-8">
            <a
              href="#experience"
              className="inline-flex items-center justify-center gap-2 rounded-pill bg-lime text-ink font-heading font-bold text-[13px] px-6 py-3.5 hover:brightness-95 transition"
            >
              <Briefcase size={15} /> View My Work
            </a>
            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-2 rounded-pill border-2 border-fg/25 text-fg font-heading font-bold text-[13px] px-6 py-3.5 hover:border-accent hover:text-accent transition"
            >
              <MessageCircle size={15} /> Let&apos;s Talk
            </a>
            <p className="basis-full pt-2 font-heading text-[10px] font-bold uppercase tracking-[0.16em] text-fg/55">
              My certification credentials via Credly
            </p>
            <CredlyBadge badgeId="a388e87c-806c-4686-ad52-6b0703386abe" />
            <CredlyBadge badgeId="dbedad99-3dcb-4d10-b727-53574049235d" />
          </motion.div>

          <motion.div variants={fadeBlurUp} className="mb-10">
            <ValueSnapshot />
          </motion.div>

          <motion.div variants={fadeBlurUp} className="mt-2">
            <ToolsPanel />
          </motion.div>
        </motion.div>
      </div>

      <Script src="https://cdn.credly.com/assets/utilities/embed.js" strategy="lazyOnload" />
    </section>
  );
}
