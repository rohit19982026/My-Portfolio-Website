"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import {
  Activity,
  Bot,
  Brain,
  CalendarDays,
  Check,
  CircleDollarSign,
  Columns3,
  Database,
  Dices,
  ExternalLink,
  LayoutDashboard,
  Mail,
  MessageSquare,
  NotebookPen,
  Plug,
  Send,
  Sparkles,
  TriangleAlert,
  Wand2,
} from "lucide-react";
import SectionHeading from "./ui/SectionHeading";

/*
 * The two dashboards below are real working ports of the dashboards I use
 * day to day: same layout, theme and logic. They live as static pages in
 * /public/demos and are embedded here. All data inside them is generated
 * randomly in the browser. Nothing is read from any real client, project,
 * person or system.
 */

const CARD_BG = "var(--color-card)";
const CARD_BORDER = "var(--color-card-border)";

const DEMOS = [
  {
    key: "program",
    label: "Program Overview",
    src: "/demos/program-overview/index.html",
    blurb:
      "One page per program: health, people, risks, account intelligence and planning. Claude reads the sources and writes the insights.",
  },
  {
    key: "el",
    label: "Engagement Leadership",
    src: "/demos/el-dashboard/index.html",
    blurb:
      "Project hygiene across a whole team: a health heatmap, a RAID log, billing and forecast checks, and drill-downs from manager to project.",
  },
] as const;

const PIPELINE = [
  {
    key: "connectors",
    title: "Connectors",
    Icon: Plug,
    blurb: "Pull the raw signal from where work already happens.",
    items: [
      { Icon: MessageSquare, label: "Team chat" },
      { Icon: Mail, label: "Email" },
      { Icon: CalendarDays, label: "Calendar" },
      { Icon: NotebookPen, label: "Meeting notes" },
      { Icon: Database, label: "Finance and staffing" },
    ],
  },
  {
    key: "skills",
    title: "Skills",
    Icon: Wand2,
    blurb: "Reusable playbooks that tell Claude how a PM would judge it.",
    items: [
      { Icon: Activity, label: "Health scoring" },
      { Icon: CircleDollarSign, label: "Burn and forecast check" },
      { Icon: TriangleAlert, label: "Risk triage" },
      { Icon: Send, label: "Status wording" },
    ],
  },
  {
    key: "model",
    title: "Claude",
    Icon: Brain,
    blurb: "Reads the evidence, applies the skills, drafts the answer.",
    items: [
      { Icon: Sparkles, label: "Summarize" },
      { Icon: Bot, label: "Reason about gaps" },
      { Icon: Check, label: "Cite the source" },
    ],
  },
  {
    key: "dash",
    title: "Dashboard",
    Icon: LayoutDashboard,
    blurb: "One live page the team can open, filter and act on.",
    items: [
      { Icon: Columns3, label: "Boards" },
      { Icon: Activity, label: "Health and burn" },
      { Icon: Send, label: "Briefs and drafts" },
    ],
  },
] as const;

export default function PMIntelligenceDemo() {
  const [active, setActive] = useState<(typeof DEMOS)[number]["key"]>("program");
  const demo = DEMOS.find((d) => d.key === active) ?? DEMOS[0];

  return (
    <section id="pm-demo" className="py-24" style={{ background: "var(--color-surface)" }}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="LIVE DEMO"
          segments={[
            { text: "Project management,", style: "fill" },
            { text: "with Claude in the loop.", style: "lime" },
          ]}
          className="mb-5"
        />
        <p className="max-w-2xl text-[16px] leading-relaxed text-fg/70">
          These are working copies of the dashboards I build as a PM: the same layout, theme and logic I use every day.
          Click around, switch views, hit refresh.
        </p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-fg/15 px-3.5 py-1.5 text-[12px] text-fg/65">
          <Dices size={14} className="text-accent" />
          Sample data only. Every name and number is randomly generated in your browser.
        </p>

        <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="How the dashboards are produced">
          {PIPELINE.map((s, i) => (
            <li key={s.key} className="rounded-2xl p-4" style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}>
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <s.Icon size={18} />
                </span>
                <span className="font-heading text-[10px] font-bold uppercase tracking-[0.14em] text-fg/40">Step {i + 1}</span>
              </div>
              <p className="mt-3 font-heading text-[15px] font-bold text-fg">{s.title}</p>
              <p className="mt-1 text-[12.5px] leading-snug text-fg/60">{s.blurb}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {s.items.map((it) => (
                  <li key={it.label} className="inline-flex items-center gap-1.5 rounded-full border border-fg/10 px-2.5 py-1 text-[11px] text-fg/70">
                    <it.Icon size={12} className="text-accent" />
                    {it.label}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label="Demo dashboards" className="flex flex-wrap gap-2">
            {DEMOS.map((d) => (
              <button
                key={d.key}
                role="tab"
                type="button"
                aria-selected={active === d.key}
                onClick={() => setActive(d.key)}
                className={`min-h-11 rounded-full border px-5 font-heading text-[12px] font-bold uppercase tracking-[0.08em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  active === d.key ? "border-accent bg-accent" : "border-fg/15 text-fg/70 hover:border-accent hover:text-accent"
                }`}
                style={active === d.key ? { color: "var(--color-surface)" } : undefined}
              >
                {d.label}
              </button>
            ))}
          </div>
          <a
            href={demo.src}
            target="_blank"
            rel="noopener"
            className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full border border-fg/15 px-4 font-heading text-[12px] font-bold uppercase tracking-[0.08em] text-fg/70 hover:border-accent hover:text-accent"
          >
            Open full screen <ExternalLink size={14} />
          </a>
        </div>
        <p className="mt-3 max-w-3xl text-[14px] leading-relaxed text-fg/60">{demo.blurb}</p>

        <motion.div
          key={demo.key}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-4 overflow-hidden rounded-2xl bg-white"
          style={{ border: `1px solid ${CARD_BORDER}`, boxShadow: "0 30px 60px -40px rgba(0,0,0,0.5)" }}
        >
          <iframe
            title={`${demo.label} demo dashboard (sample data)`}
            src={demo.src}
            loading="lazy"
            className="block h-[78vh] min-h-[560px] w-full border-0"
          />
        </motion.div>
      </div>
    </section>
  );
}
