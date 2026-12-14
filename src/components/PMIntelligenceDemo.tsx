"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import {
  Brain,
  Dices,
  ExternalLink,
  LayoutDashboard,
  MousePointerClick,
  Plug,
  RefreshCw,
  Sparkles,
  Wand2,
} from "lucide-react";
import SectionHeading from "./ui/SectionHeading";

/*
 * The dashboard in the window is a working copy of one I use day to day:
 * same layout, theme and logic. It lives as a static page in
 * /public/demos/program-overview and is embedded here. Everything inside it
 * is generated randomly in the browser. Nothing is read from any real client,
 * project, person or system.
 */

const DEMO_SRC = "/demos/program-overview/index.html";
const BORDER = "var(--color-card-border)";

const TRY_THIS = [
  { Icon: MousePointerClick, text: "Click a row on the roadmap" },
  { Icon: Sparkles, text: "Open Account intelligence" },
  { Icon: RefreshCw, text: "Press Refresh for a new data set" },
] as const;

const STEPS = [
  {
    Icon: Plug,
    title: "Connect",
    line: "Chat, email, calendar, meeting notes, finance and staffing data.",
  },
  {
    Icon: Wand2,
    title: "Apply skills",
    line: "Reusable playbooks for health scoring, burn checks, risk triage and status wording.",
  },
  {
    Icon: Brain,
    title: "Claude reasons",
    line: "Reads the evidence, spots the gaps, drafts the update and cites its source.",
  },
  {
    Icon: LayoutDashboard,
    title: "One dashboard",
    line: "Roadmap, people, risks and plans on one page I can filter, question and act on.",
  },
] as const;

export default function PMIntelligenceDemo() {
  const [loaded, setLoaded] = useState(false);

  return (
    <section id="pm-demo" className="relative isolate overflow-hidden py-24 sm:py-28" style={{ background: "var(--color-surface)" }}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* ---- heading ---- */}
        <SectionHeading
          eyebrow="LIVE DEMO"
          segments={[
            { text: "Project management,", style: "fill" },
            { text: "with Claude in the loop.", style: "lime" },
          ]}
          className="mb-6"
        />
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-xl text-[16px] leading-relaxed text-fg/70 sm:text-[17px]">
            A working copy of the program dashboard I use as a PM. Same layout, same logic. Claude reads the sources and
            writes the insights. Go ahead and use it.
          </p>
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-fg/15 bg-fg/[0.03] px-4 py-2 text-[12.5px] text-fg/70">
            <Dices size={14} className="text-accent" aria-hidden />
            Sample data. Every name and number is made up.
          </p>
        </div>

        {/* ---- try this ---- */}
        <ul className="mt-9 flex flex-wrap items-center gap-2.5" aria-label="Things to try">
          <li className="mr-1 font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-fg/45">Try</li>
          {TRY_THIS.map(({ Icon, text }, i) => (
            <li
              key={text}
              className="inline-flex items-center gap-2 rounded-full border border-fg/12 bg-fg/[0.03] py-1.5 pl-1.5 pr-4 text-[13px] text-fg/80"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-[11px] font-bold" style={{ color: "var(--color-surface)" }}>
                {i + 1}
              </span>
              <Icon size={14} className="text-accent" aria-hidden />
              {text}
            </li>
          ))}
        </ul>

        {/* ---- the dashboard, in a window ---- */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="relative mt-5"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-4 -inset-y-10 -z-10 opacity-70 blur-3xl sm:-inset-x-10"
            style={{
              background:
                "radial-gradient(55% 55% at 50% 45%, color-mix(in srgb, var(--color-accent) 24%, transparent), transparent 70%)",
            }}
          />
          <div
            className="overflow-hidden rounded-2xl"
            style={{
              background: "var(--color-surface-alt)",
              border: `1px solid ${BORDER}`,
              boxShadow: "0 40px 80px -40px rgba(8,12,40,0.45), 0 2px 0 rgba(255,255,255,0.04) inset",
            }}
          >
            {/* window bar */}
            <div className="flex items-center gap-3 border-b px-4 py-2.5" style={{ borderColor: BORDER }}>
              <span aria-hidden className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-fg/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-fg/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-fg/20" />
              </span>
              <span className="mx-auto hidden min-w-0 flex-1 justify-center sm:flex">
                <span className="truncate rounded-full bg-fg/[0.06] px-4 py-1 text-[12px] text-fg/55">
                  Program Overview · interactive demo
                </span>
              </span>
              <a
                href={DEMO_SRC}
                target="_blank"
                rel="noopener"
                className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-heading text-[11.5px] font-bold uppercase tracking-[0.1em] text-fg/70 transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:ml-0"
              >
                <span className="hidden sm:inline">Open full screen</span>
                <span className="sm:hidden">Full screen</span>
                <ExternalLink size={14} aria-hidden />
              </a>
            </div>

            {/* the page itself */}
            <div className="relative h-[76vh] min-h-[540px] max-h-[860px] bg-white">
              {!loaded && (
                <div aria-hidden className="absolute inset-0 z-10 flex flex-col gap-4 bg-[#eef1ef] p-6 motion-safe:animate-pulse">
                  <div className="h-16 rounded-2xl bg-white" />
                  <div className="h-40 rounded-2xl bg-white/80" />
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                    {[0, 1, 2, 3, 4].map((n) => (
                      <div key={n} className="h-16 rounded-xl bg-white/70" />
                    ))}
                  </div>
                  <div className="flex-1 rounded-2xl bg-white/60" />
                </div>
              )}
              <iframe
                title="Program Overview demo dashboard (sample data)"
                src={DEMO_SRC}
                loading="lazy"
                onLoad={() => setLoaded(true)}
                className="block h-full w-full border-0"
              />
            </div>
          </div>
          <p className="mt-3 text-center text-[12.5px] text-fg/50">
            Scroll inside the window to explore. It runs entirely in your browser.
          </p>
          <p className="mt-1 text-center text-[12.5px] text-accent sm:hidden">
            Best on a larger screen. Tap Full screen for more room.
          </p>
        </motion.div>

        {/* ---- how it works ---- */}
        <div className="mt-20">
          <p className="font-heading text-[11px] font-bold uppercase tracking-[0.2em] text-accent">How it works</p>
          <h3 className="mt-3 max-w-xl font-heading text-[22px] font-bold leading-snug text-fg sm:text-[26px]">
            From scattered updates to one page you can trust.
          </h3>
          <ol className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ Icon, title, line }, i) => (
              <li key={title} className="relative pt-9">
                <span aria-hidden className="absolute left-0 right-0 top-[15px] h-px bg-fg/15 lg:block" />
                <span
                  className="absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-full bg-accent font-heading text-[13px] font-bold"
                  style={{ color: "var(--color-surface)" }}
                >
                  {i + 1}
                </span>
                <span className="flex items-center gap-2.5">
                  <Icon size={20} className="text-accent" aria-hidden />
                  <span className="font-heading text-[17px] font-bold text-fg">{title}</span>
                </span>
                <p className="mt-2 text-[14.5px] leading-relaxed text-fg/65">{line}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
