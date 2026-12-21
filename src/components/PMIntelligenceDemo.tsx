"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import {
  Brain,
  Building2,
  Dices,
  Layers,
  Target,
  ExternalLink,
  LayoutDashboard,
  MousePointerClick,
  Plug,
  RefreshCw,
  Sparkles,
  Wand2,
} from "lucide-react";
import SectionTitle from "./ui/SectionTitle";
import { demo as copy } from "@/lib/content";

/*
 * The dashboards in the window are working copies of ones I use day to day:
 * same layout, theme and logic. Each lives as a static page in
 * /public/demos/<name> and is embedded here. Everything inside it
 * is generated randomly in the browser. Nothing is read from any real client,
 * project, person or system.
 */

const BORDER = "var(--color-card-border)";

// Three views, from the whole program down to one project's goals. Each one is
// a static page under /public/demos, filled with randomly generated data.
const DEMOS = [
  {
    id: "program",
    label: "Program view",
    hint: "All projects for one client",
    Icon: Building2,
    src: "/demos/program-overview/index.html",
    title: "Program Overview",
    tries: [
      { Icon: MousePointerClick, text: "Click a row on the roadmap" },
      { Icon: Sparkles, text: "Open Account intelligence" },
      { Icon: RefreshCw, text: "Press Refresh for a new data set" },
    ],
  },
  {
    id: "project",
    label: "Project view",
    hint: "One project, in depth",
    Icon: Layers,
    src: "/demos/project-hub/index.html",
    title: "Project Hub",
    tries: [
      { Icon: MousePointerClick, text: "Open each tab on the left" },
      { Icon: Sparkles, text: "Look at health, budget and risks" },
      { Icon: RefreshCw, text: "Press Refresh for a new data set" },
    ],
  },
  {
    id: "goals",
    label: "Project goals",
    hint: "What success looks like",
    Icon: Target,
    src: "/demos/project-objectives/index.html",
    title: "Project Objectives",
    tries: [
      { Icon: MousePointerClick, text: "Click a goal to see next steps" },
      { Icon: Sparkles, text: "Check status and progress" },
      { Icon: RefreshCw, text: "Press Refresh for a new data set" },
    ],
  },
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
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  const demo = DEMOS[active];
  const isLoaded = !!loaded[demo.id];

  return (
    <section id="pm-demo" aria-labelledby="demo-title" className="relative isolate overflow-hidden bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* ---- heading ---- */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <SectionTitle id="demo-title" eyebrow={copy.eyebrow} title={copy.title} highlight={copy.highlight}>
            <p>{copy.intro}</p>
          </SectionTitle>
          <p className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-fg/15 bg-fg/[0.03] px-4 py-2 text-[12.5px] text-fg/70">
            <Dices size={14} className="text-accent" aria-hidden />
            Sample data. Every name and number is made up.
          </p>
        </div>

        {/* ---- view switcher ---- */}
        <div role="tablist" aria-label="Choose a dashboard view" className="mt-9 grid gap-2.5 sm:grid-cols-3">
          {DEMOS.map((d, i) => {
            const on = i === active;
            return (
              <button
                key={d.id}
                role="tab"
                id={`demo-tab-${d.id}`}
                aria-selected={on}
                aria-controls="demo-panel"
                onClick={() => setActive(i)}
                className={`group relative isolate flex min-h-14 items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-[border-color,background-color,color,transform] duration-200 [touch-action:manipulation] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  on ? "border-transparent" : "border-fg/15 bg-fg/[0.03] hover:border-fg/30 hover:bg-fg/[0.05]"
                }`}
                style={on ? { color: "var(--color-surface-alt)" } : undefined}
              >
                {on && (
                  <motion.span
                    layoutId="demo-tab-bg"
                    aria-hidden
                    className="absolute inset-0 -z-10 rounded-2xl bg-accent shadow-[0_14px_30px_-16px_rgba(13,34,238,0.7)]"
                    transition={{ type: "spring", stiffness: 420, damping: 38 }}
                  />
                )}
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${on ? "bg-white/20" : "bg-accent"}`}
                  style={on ? undefined : { color: "var(--color-surface-alt)" }}
                >
                  <d.Icon size={18} aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block font-heading text-[15px] font-bold leading-tight">{d.label}</span>
                  <span className={`block text-[12.5px] leading-snug ${on ? "opacity-80" : "text-fg/55"}`}>{d.hint}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* ---- try this ---- */}
        <ul className="mt-5 flex flex-wrap items-center gap-2.5" aria-label="Things to try">
          <li className="mr-1 font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-fg/45">Try</li>
          {demo.tries.map(({ Icon, text }, i) => (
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
            id="demo-panel"
            role="tabpanel"
            aria-labelledby={`demo-tab-${demo.id}`}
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
                  {demo.title} · interactive demo
                </span>
              </span>
              <a
                href={demo.src}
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
              {!isLoaded && (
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
                key={demo.id}
                title={`${demo.title} demo dashboard (sample data)`}
                src={demo.src}
                loading="lazy"
                onLoad={() => setLoaded((l) => ({ ...l, [demo.id]: true }))}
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
