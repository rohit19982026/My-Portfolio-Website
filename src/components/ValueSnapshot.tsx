"use client";

import { motion } from "framer-motion";
import {
  Users,
  Target,
  Bot,
  Cpu,
  Clock,
  CheckCircle2,
  Zap,
  FileText,
  Network,
  DollarSign,
  BarChart3,
  Bell,
  Briefcase,
  Sparkles,
} from "lucide-react";

const CARD_BG = "var(--color-card)";
const CARD_BORDER = "var(--color-card-border)";
const PURPLE = "#8B7FF0";

// Every figure is one stated on the resume. Nothing is rounded up.
const stats = [
  { Icon: Clock, value: "6 Yrs", label: "In IT delivery" },
  { Icon: Target, value: "4–5", label: "Programs run at once" },
  { Icon: Users, value: "12–15", label: "Engineers per program" },
  { Icon: Zap, value: "4–8 Hrs", label: "Saved every week with agents" },
] as const;

// 2x2 grid on small screens, one row of four on large screens.
const STAT_BORDERS = [
  "",
  "border-l lg:border-l",
  "border-t lg:border-t-0 lg:border-l",
  "border-t border-l lg:border-t-0",
] as const;

// Each card leads with the outcome a client gets, then how it happens.
const outcomes = [
  {
    Icon: Users,
    color: "var(--color-accent)",
    outcome: "One owner, start to finish",
    how: "I run four or five programs at a time, from the signed SOW to the final handover.",
  },
  {
    Icon: Target,
    color: PURPLE,
    outcome: "No budget surprises",
    how: "Monthly invoicing and burn tracking, so money problems show up early.",
  },
  {
    Icon: Bot,
    color: PURPLE,
    outcome: "Less manual reporting",
    how: "Glean and Claude agents write the reports and run the checks.",
  },
  {
    Icon: Cpu,
    color: "var(--color-accent)",
    outcome: "Client and engineers in sync",
    how: "Client VPs in the US, engineers in India, and me keeping them aligned.",
  },
] as const;

const pipeline = [
  { label: "Project initiation", Icon: FileText },
  { label: "Delivery workflows", Icon: Network },
  { label: "Financial reviews", Icon: DollarSign },
  { label: "Reporting & updates", Icon: BarChart3 },
  { label: "Notifications & briefs", Icon: Bell },
] as const;

const toolkit = [
  {
    title: "Core skills",
    Icon: Briefcase,
    color: "var(--color-accent)",
    items: ["Stakeholder management", "Cross-team coordination", "Executive communication", "Risk & budget control"],
  },
  {
    title: "AI & automation",
    Icon: Sparkles,
    color: PURPLE,
    items: ["Claude & Claude Code", "Glean agents", "n8n", "MCP · Jira REST API"],
  },
] as const;

const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
};

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-accent">{children}</p>
  );
}

export default function ValueSnapshot() {
  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Intro: who this is for, in one line */}
      <motion.div {...reveal} className="max-w-2xl">
        <Eyebrow>What you get</Eyebrow>
        <h2 className="mt-2 font-heading text-[26px] sm:text-[32px] font-bold leading-tight tracking-tight text-fg">
          A program owner who keeps delivery, budget, and reporting under control.
        </h2>
      </motion.div>

      {/* 1. Numbers first: executives scan these before anything else */}
      <motion.dl
        {...reveal}
        className="grid grid-cols-2 lg:grid-cols-4 rounded-2xl overflow-hidden"
        style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}
      >
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`p-5 sm:p-6 border-[color:var(--color-card-border)] ${STAT_BORDERS[i]}`}
          >
            <s.Icon size={18} strokeWidth={1.75} className="text-accent" aria-hidden="true" />
            <dd className="mt-3 font-heading text-[30px] sm:text-[38px] font-bold leading-none tracking-tight text-fg whitespace-nowrap">
              {s.value}
            </dd>
            <dt className="mt-2 text-[13px] leading-snug text-fg/65">{s.label}</dt>
          </div>
        ))}
      </motion.dl>

      {/* 2. Outcomes: what the client gets, then how */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {outcomes.map((o, i) => (
          <motion.div
            key={o.outcome}
            {...reveal}
            transition={{ ...reveal.transition, delay: i * 0.06 }}
            className="rounded-2xl p-5 sm:p-6"
            style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}
          >
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center"
              style={{
                background: `color-mix(in srgb, ${o.color} 14%, transparent)`,
                border: `1px solid color-mix(in srgb, ${o.color} 30%, transparent)`,
              }}
            >
              <o.Icon size={20} strokeWidth={1.75} style={{ color: o.color }} aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-heading text-[17px] font-bold leading-snug text-fg">{o.outcome}</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-fg/65">{o.how}</p>
          </motion.div>
        ))}
      </div>

      {/* 3. How it runs + toolkit */}
      <div className="grid lg:grid-cols-[1.25fr_1fr] gap-4 sm:gap-5">
        <motion.div
          {...reveal}
          className="rounded-2xl p-5 sm:p-6"
          style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}
        >
          <Eyebrow>How the automation runs</Eyebrow>
          <p className="mt-2 text-[14px] leading-relaxed text-fg/65">
            Agents handle the repeat work at each stage, so my time goes to people and decisions.
          </p>
          <ol className="mt-6 grid gap-4 md:grid-cols-5 md:gap-2">
            {pipeline.map((step, i) => (
              <li key={step.label} className="relative flex md:flex-col items-center md:text-center gap-3 md:gap-2.5">
                {i < pipeline.length - 1 && (
                  <>
                    <span
                      className="absolute left-[21px] top-11 h-4 w-px md:hidden"
                      style={{ background: CARD_BORDER }}
                      aria-hidden="true"
                    />
                    <span
                      className="hidden md:block absolute top-[21px] left-[calc(50%+26px)] right-[calc(-50%+26px)] h-px"
                      style={{ borderTop: "1.5px dashed var(--color-divider)" }}
                      aria-hidden="true"
                    />
                  </>
                )}
                <span
                  className="relative w-[43px] h-[43px] rounded-full flex items-center justify-center shrink-0"
                  style={{
                    background: "color-mix(in srgb, var(--color-accent) 12%, var(--color-surface-alt))",
                    border: "1px solid color-mix(in srgb, var(--color-accent) 35%, transparent)",
                  }}
                >
                  <step.Icon size={18} strokeWidth={1.75} className="text-accent" aria-hidden="true" />
                  <span
                    className="absolute -top-1.5 -right-1.5 w-[18px] h-[18px] rounded-full bg-accent text-[10px] font-bold flex items-center justify-center"
                    style={{ color: "var(--color-surface)" }}
                  >
                    {i + 1}
                  </span>
                </span>
                <span className="text-[13.5px] md:text-[12.5px] leading-tight font-medium text-fg/80">
                  {step.label}
                </span>
              </li>
            ))}
          </ol>
        </motion.div>

        <motion.div
          {...reveal}
          className="rounded-2xl p-5 sm:p-6"
          style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}
        >
          <Eyebrow>Toolkit</Eyebrow>
          <div className="mt-4 space-y-5">
            {toolkit.map((group) => (
              <div key={group.title}>
                <p className="flex items-center gap-2 font-heading text-[13px] font-bold text-fg">
                  <group.Icon size={15} style={{ color: group.color }} aria-hidden="true" />
                  {group.title}
                </p>
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] text-fg/80"
                      style={{
                        background: `color-mix(in srgb, ${group.color} 10%, transparent)`,
                        border: `1px solid color-mix(in srgb, ${group.color} 26%, transparent)`,
                      }}
                    >
                      <CheckCircle2 size={13} style={{ color: group.color }} aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
