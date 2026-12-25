"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { Building2, ExternalLink, Layers, Play, Target } from "lucide-react";
import AuditBars from "./AuditBars";
import SectionTitle from "./ui/SectionTitle";
import { demo as copy } from "@/lib/content";

/*
 * The dashboards are working copies of ones I use day to day: same layout,
 * theme and logic. Each lives as a static page in /public/demos/<name>.
 * Everything inside is generated randomly in the browser. Nothing is read from
 * any real client, project, person or system.
 *
 * Each one shows as a picture first, so it never traps the page's scroll. On a
 * laptop a click starts it in place; on a phone it opens full screen, where it
 * has room. The pictures are in /public/demos/posters.
 */
const DEMOS = [
  { id: "program", label: "Program", hint: "All projects for one client", Icon: Building2, src: "/demos/program-overview/index.html", title: "Program overview" },
  { id: "project", label: "Project", hint: "One project, in depth", Icon: Layers, src: "/demos/project-hub/index.html", title: "Project hub" },
  { id: "goals", label: "Goals", hint: "What success looks like", Icon: Target, src: "/demos/project-objectives/index.html", title: "Project objectives" },
] as const;

const PLAY =
  "inline-flex items-center gap-2.5 rounded-full bg-lime px-6 py-3.5 font-heading text-[16px] font-bold text-ink shadow-[0_18px_40px_-14px_rgba(13,13,15,0.6)] transition-transform group-hover:scale-[1.03]";

export default function PMIntelligenceDemo() {
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false);
  const demo = DEMOS[active];

  return (
    <section id="pm-demo" aria-labelledby="demo-title" className="bg-surface pb-14 sm:pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionTitle id="demo-title" eyebrow={copy.eyebrow} title={copy.title} highlight={copy.highlight}>
          <p>{copy.intro}</p>
        </SectionTitle>

        <div role="tablist" aria-label="Choose a dashboard" className="mt-7 grid grid-cols-3 gap-2 sm:gap-2.5">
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
                className={`relative isolate flex min-h-12 items-center justify-center gap-3 rounded-2xl border px-3 py-2.5 transition-[border-color,background-color,color,transform] duration-200 [touch-action:manipulation] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:justify-start sm:px-4 sm:text-left ${
                  on ? "border-transparent text-surface-alt" : "border-fg/15 bg-fg/[0.03] hover:border-fg/30 hover:bg-fg/[0.05]"
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="demo-tab-bg"
                    aria-hidden
                    className="absolute inset-0 -z-10 rounded-2xl bg-accent"
                    transition={{ type: "spring", stiffness: 420, damping: 38 }}
                  />
                )}
                <d.Icon size={19} aria-hidden className="max-sm:hidden" />
                <span>
                  <span className="block font-heading text-[15px] font-bold leading-tight">{d.label}</span>
                  <span className={`block text-[13px] leading-snug max-sm:hidden ${on ? "opacity-80" : "text-fg/60"}`}>{d.hint}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div
          id="demo-panel"
          role="tabpanel"
          aria-labelledby={`demo-tab-${demo.id}`}
          className="mt-3 overflow-hidden rounded-2xl border border-card-border bg-white shadow-[0_40px_80px_-40px_rgba(8,12,40,0.45)]"
        >
          {/* phone: a picture that opens the demo full screen */}
          <a href={demo.src} target="_blank" rel="noopener" className="group relative block aspect-[1/1] sm:hidden">
            <Image
              src={`/demos/posters/${demo.id}-tall.webp`}
              alt={`${demo.title} dashboard with sample data`}
              fill
              sizes="(max-width: 639px) 92vw, 1px"
              className="object-cover object-top"
            />
            <span className="absolute inset-x-0 bottom-0 flex h-2/5 items-end justify-center bg-gradient-to-t from-white via-white/80 to-transparent pb-6">
              <span className={PLAY}>
                <ExternalLink size={17} strokeWidth={2.4} aria-hidden /> Open it
              </span>
            </span>
          </a>

          {/* tablet and up: click to start it in place */}
          <div className="relative hidden aspect-video sm:block">
            {live ? (
              <iframe
                key={demo.id}
                title={`${demo.title} demo dashboard (sample data)`}
                src={demo.src}
                className="block h-full w-full border-0"
              />
            ) : (
              <button type="button" onClick={() => setLive(true)} className="group absolute inset-0 cursor-pointer" aria-label={`Start the ${demo.title} demo`}>
                <Image
                  src={`/demos/posters/${demo.id}-wide.webp`}
                  alt=""
                  fill
                  sizes="(min-width: 1152px) 1104px, (min-width: 640px) 96vw, 1px"
                  className="object-cover object-top"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-ink/15 transition-colors group-hover:bg-ink/25">
                  <span className={PLAY}>
                    <Play size={17} strokeWidth={2.4} fill="currentColor" aria-hidden /> Click to try it
                  </span>
                </span>
              </button>
            )}
          </div>
        </div>
        <p className="mt-3 flex flex-wrap items-center justify-between gap-x-6 text-[14px] text-fg/60">
          Every name and number in it is made up.
          <a href={demo.src} target="_blank" rel="noopener" className="hidden min-h-11 items-center gap-2 font-heading font-bold text-accent sm:inline-flex">
            <span className="ulink">Open full screen</span>
            <ExternalLink size={14} aria-hidden />
          </a>
        </p>

        <AuditBars />
      </div>
    </section>
  );
}
