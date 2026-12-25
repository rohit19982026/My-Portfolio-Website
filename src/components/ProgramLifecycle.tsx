"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  Handshake,
  ClipboardCheck,
  Flag,
  Activity,
  PackageCheck,
  Check,
  Sparkles,
  Rocket,
  ShieldAlert,
  Wallet,
  Megaphone,
  Users,
  TrendingUp,
  Bot,
} from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;
const VIOLET = "#8B7FF0";

// The five phases every program moves through, and what I own in each.
// Kept short on purpose: three actions and one result per phase.
const phases = [
  {
    name: "Pre-close",
    when: "Before signing",
    Icon: Handshake,
    does: ["Read the whole contract (SOW)", "Check the scope, billing and team", "Question dates that look too tight"],
    result: "Dates we can meet",
    ai: false,
  },
  {
    name: "Set up",
    when: "Right after signing",
    Icon: ClipboardCheck,
    does: ["Set budget, dates and rates", "Get the team and system access ready", "Open the Jira board and shared channel"],
    result: "Ready for kickoff",
    ai: true,
  },
  {
    name: "Plan & kick off",
    when: "Start of delivery",
    Icon: Flag,
    does: ["Brief our team first, then the client", "Agree who to call when we're stuck", "List what could block us"],
    result: "An agreed plan",
    ai: true,
  },
  {
    name: "Execute",
    when: "Most of the project",
    Icon: Activity,
    does: ["Send a status update every week", "Compare spend with the plan", "Agree the cost of every change"],
    result: "Finished work",
    ai: true,
  },
  {
    name: "Close",
    when: "Final weeks",
    Icon: PackageCheck,
    does: ["Get the client's sign-off", "Hand over, note what we learned", "Finish billing, close access"],
    result: "Signed off",
    ai: false,
  },
] as const;

// Work that runs alongside the phases. `from` and `to` are phase numbers (1 to 5).
const lanes = [
  {
    title: "Risks & escalations",
    Icon: ShieldAlert,
    from: 1,
    to: 5,
    detail: "One list of risks. When something blocks the team, I get the first call.",
  },
  {
    title: "Budget & billing",
    Icon: Wallet,
    from: 1,
    to: 5,
    detail: "I compare spend with the forecast, and send the invoice each month.",
  },
  {
    title: "Stakeholders & updates",
    Icon: Megaphone,
    from: 1,
    to: 5,
    detail: "A weekly update in plain words, and regular calls with the client's leaders.",
  },
  {
    title: "Team & capacity",
    Icon: Users,
    from: 2,
    to: 5,
    detail: "Who works on what, who joins next, and who has too much.",
  },
  {
    title: "Sprints & releases",
    Icon: Rocket,
    from: 3,
    to: 5,
    detail: "Plan and demo every sprint. A go or no-go check before each release.",
  },
  {
    title: "Growth",
    Icon: TrendingUp,
    from: 4,
    to: 5,
    detail: "If the client needs more, I tell the account team.",
  },
] as const;

const aiLane = {
  title: "AI agents & workflows",
  Icon: Bot,
  from: 2,
  to: 5,
  detail: "Agents I built with Claude do the first draft. I check it before it goes out.",
  chips: ["Status reports", "Budget checks", "Kickoff decks", "Briefs & alerts"],
} as const;

function Dots({ from, to }: { from: number; to: number }) {
  return (
    <span className="flex items-center gap-1" aria-label={`Stages ${from} to ${to}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`h-1.5 w-5 rounded-full ${n >= from && n <= to ? "bg-accent" : "bg-fg/15"}`}
        />
      ))}
    </span>
  );
}

export default function ProgramLifecycle() {
  const reduce = useReducedMotion();
  const rise = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-60px" },
          transition: { duration: 0.55, ease: EASE, delay },
        };

  return (
    <section aria-labelledby="lifecycle-heading">
      <motion.div {...rise()} className="max-w-2xl">
        <p className="font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
          Start to finish
        </p>
        <h2
          id="lifecycle-heading"
          className="mt-2 font-heading text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-fg sm:text-[38px]"
        >
          What I do at each stage, from contract to sign-off.
        </h2>
        <p className="mt-3 text-[15.5px] leading-relaxed text-fg/65">
          The green line on each card is what you have when that stage ends.
        </p>
      </motion.div>

      <ol className="relative mt-10 grid gap-4 lg:grid-cols-5 lg:gap-3">
        {/* Progress line behind the phase icons (desktop) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-[10%] right-[10%] top-[34px] hidden h-px lg:block"
          style={{ borderTop: "1.5px dashed var(--color-divider)" }}
        />

        {phases.map((p, i) => {
          const last = i === phases.length - 1;
          return (
            <motion.li
              key={p.name}
              {...rise(i * 0.06)}
              className="group relative flex flex-col rounded-2xl p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_30px_-18px_rgba(13,13,15,0.35)]"
              style={{ background: "var(--color-surface-alt)", border: "1px solid var(--color-card-border)" }}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`relative flex h-[52px] w-[52px] items-center justify-center rounded-2xl ${
                    last ? "bg-lime text-ink" : "bg-accent"
                  }`}
                  style={last ? undefined : { color: "var(--color-surface-alt)" }}
                >
                  <p.Icon size={24} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="font-heading text-[40px] font-bold leading-none text-fg/10">0{i + 1}</span>
              </div>

              <h3 className="mt-4 font-heading text-[19px] font-bold leading-tight text-fg">{p.name}</h3>
              <p className="mt-0.5 text-[12.5px] font-medium text-fg/50">{p.when}</p>

              <ul className="mt-4 space-y-2.5">
                {p.does.map((d) => (
                  <li key={d} className="flex items-start gap-2 text-[14px] leading-snug text-fg/75">
                    <Check size={15} strokeWidth={2.5} className="mt-[2px] shrink-0 text-accent" aria-hidden="true" />
                    {d}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-5">
                {p.ai && (
                  <span
                    className="mb-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold"
                    style={{ background: `${VIOLET}22`, color: "#5B4FD6", border: `1px solid ${VIOLET}55` }}
                  >
                    <Sparkles size={12} aria-hidden="true" /> An agent helps
                  </span>
                )}
                <p className="rounded-xl bg-lime px-3 py-2 text-[13px] font-bold leading-snug text-ink">
                  <span aria-hidden="true">→ </span>
                  {p.result}
                </p>
              </div>
            </motion.li>
          );
        })}
      </ol>

      {/* Work that runs alongside the phases */}
      <motion.div {...rise()} className="mt-14 max-w-2xl">
        <p className="font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-accent">All the way through</p>
        <h3 className="mt-2 font-heading text-[24px] font-bold leading-[1.15] tracking-[-0.01em] text-fg sm:text-[30px]">
          Work that runs across stages.
        </h3>
      </motion.div>

      {/* Desktop: a roadmap grid. Phases run across the top, each duty is a bar
          stretching over the phases it covers. */}
      <motion.div
        {...rise()}
        className="mt-7 hidden overflow-hidden rounded-2xl lg:block"
        style={{ background: "var(--color-surface-alt)", border: "1px solid var(--color-card-border)" }}
      >
        <div
          className="grid grid-cols-[230px_1fr]"
          style={{ background: "var(--color-card)", borderBottom: "1px solid var(--color-card-border)" }}
        >
          <p className="flex items-center px-5 py-3 font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-fg/55">
            Ongoing work
          </p>
          <div className="grid grid-cols-5">
            {phases.map((p, i) => (
              <p
                key={p.name}
                className="px-3 py-3 font-heading text-[12px] font-bold text-fg/70"
                style={{ borderLeft: "1px solid var(--color-card-border)" }}
              >
                <span className="mr-1.5 text-accent">0{i + 1}</span>
                {p.name}
              </p>
            ))}
          </div>
        </div>

        {[...lanes, aiLane].map((l) => {
          const isAi = l.title === aiLane.title;
          return (
            <div
              key={l.title}
              className="group grid grid-cols-[230px_1fr] transition-colors duration-200 hover:bg-fg/[0.025]"
              style={{
                borderTop: "1px solid var(--color-card-border)",
                background: isAi ? `${VIOLET}0F` : undefined,
              }}
            >
              <div className="flex items-center gap-3 px-5 py-4">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${isAi ? "text-white" : "bg-accent"}`}
                  style={isAi ? { background: VIOLET } : { color: "var(--color-surface-alt)" }}
                >
                  <l.Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <p className="font-heading text-[15px] font-bold leading-tight text-fg">{l.title}</p>
              </div>

              <div className="relative grid grid-cols-5 items-center">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    aria-hidden="true"
                    className="h-full"
                    style={{ gridColumn: n, gridRow: 1, borderLeft: "1px solid var(--color-card-border)" }}
                  />
                ))}
                <div
                  className={`relative z-10 my-3 rounded-xl px-4 py-3 shadow-sm transition-transform duration-200 group-hover:-translate-y-px ${
                    isAi ? "text-white" : "bg-accent"
                  }`}
                  style={{
                    gridColumn: `${l.from} / ${l.to + 1}`,
                    gridRow: 1,
                    margin: "12px 8px",
                    ...(isAi
                      ? { background: `linear-gradient(110deg, ${VIOLET}, #6F63E0)` }
                      : { color: "var(--color-surface-alt)" }),
                  }}
                >
                  <p className="text-[13.5px] font-medium leading-snug">{l.detail}</p>
                  {isAi && (
                    <ul className="mt-2.5 flex flex-wrap gap-1.5">
                      {aiLane.chips.map((c) => (
                        <li
                          key={c}
                          className="rounded-full bg-white/20 px-2.5 py-0.5 text-[12px] font-semibold text-white"
                        >
                          {c}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </motion.div>

      {/* Phones and tablets: stacked cards with a 5-step phase indicator */}
      <ul className="mt-6 space-y-3 lg:hidden">
        {[...lanes, aiLane].map((l, i) => {
          const isAi = l.title === aiLane.title;
          return (
            <motion.li
              key={l.title}
              {...rise(i * 0.03)}
              className="rounded-2xl p-4"
              style={
                isAi
                  ? { background: `linear-gradient(135deg, ${VIOLET}26, ${VIOLET}0D)`, border: `1px solid ${VIOLET}66` }
                  : { background: "var(--color-surface-alt)", border: "1px solid var(--color-card-border)" }
              }
            >
              <div className="flex items-start gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isAi ? "text-white" : "bg-accent"}`}
                  style={isAi ? { background: VIOLET } : { color: "var(--color-surface-alt)" }}
                >
                  <l.Icon size={19} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-heading text-[16px] font-bold leading-tight text-fg">{l.title}</p>
                  <p className="mt-1 text-[14px] leading-snug text-fg/65">{l.detail}</p>
                </div>
              </div>
              {isAi && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {aiLane.chips.map((c) => (
                    <li
                      key={c}
                      className="rounded-full bg-white/70 px-3 py-1 text-[12.5px] font-semibold text-fg/85"
                      style={{ border: `1px solid ${VIOLET}55` }}
                    >
                      {c}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-3 flex items-center gap-3">
                <Dots from={l.from} to={l.to} />
                <span className="text-[12px] font-medium text-fg/50">
                  {l.from === 1 && l.to === 5 ? "Every stage" : `Stages ${l.from} to ${l.to}`}
                </span>
              </div>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}
