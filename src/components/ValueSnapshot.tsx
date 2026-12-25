"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BarChart3, CalendarDays, Receipt, Repeat, Siren, Sparkles } from "lucide-react";
import ProgramLifecycle from "./ProgramLifecycle";

const VIOLET = "#8B7FF0";

// Every figure is one stated on the resume. Nothing is rounded up.
const stats = [
  { value: "4–5", label: "client projects I run at a time" },
  { value: "12–15", label: "engineers on each project" },
  { value: "6+ yrs", label: "in IT, four of them at phData" },
  { value: "95%", label: "of milestones on schedule, on Snowflake and AWS work" },
] as const;

// The rhythm I keep on every program, from daily-to-quarterly.
const rhythm = [
  { Icon: CalendarDays, every: "Every week", short: "Weekly", what: "Client update, project health, open risks", agent: true },
  { Icon: Repeat, every: "Every sprint", short: "Each sprint", what: "Plan the work, then demo it", agent: false },
  { Icon: Receipt, every: "Every month", short: "Monthly", what: "Check timecards and rates, then invoice", agent: true },
  { Icon: BarChart3, every: "Every quarter", short: "Quarterly", what: "Go over results and next steps with the client", agent: false },
  { Icon: Siren, every: "As needed", short: "As needed", what: "Agree the cost of extra work before it starts", agent: false },
] as const;

const skills = [
  "Updates for VPs and directors",
  "Scope and change orders",
  "Risks and blockers",
  "Budgets and forecasts",
] as const;
const aiTools = ["Claude & Claude Code", "Glean agents", "n8n", "MCP", "Jira REST API"] as const;

const EASE = [0.16, 1, 0.3, 1] as const;

function ValueBand() {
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
    <section
      aria-labelledby="value-heading"
      className="relative isolate overflow-hidden rounded-[28px] text-fg"
      style={{ background: "var(--color-surface-alt)", border: "1px solid var(--color-card-border)" }}
    >
      {/* Faint dot texture, same as the rest of the page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-60"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(140,160,255,0.16) 1px, transparent 1.6px)",
          backgroundSize: "26px 26px",
        }}
      />

      <div className="grid gap-12 p-6 sm:p-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:p-14">
        {/* LEFT: the pitch and the scoreboard */}
        <div>
          <motion.p
            {...rise()}
            className="inline-flex items-center gap-2 rounded-full border border-fg/15 bg-lime px-3 py-1.5 font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-ink"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-ink" aria-hidden="true" />
            How I work
          </motion.p>

          <motion.h2
            id="value-heading"
            {...rise(0.05)}
            className="mt-5 font-heading text-[32px] font-bold leading-[1.08] tracking-[-0.02em] sm:text-[44px]"
          >
            I run the project.{" "}
            <span className="text-accent">My AI agents write the first draft of the status report.</span>
          </motion.h2>

          <motion.p {...rise(0.1)} className="mt-5 max-w-[520px] text-[16px] leading-[1.65] text-fg/70">
            Every Monday an agent reads Jira, Slack and our project reports, scores each project&apos;s health and drafts the
            client update. I correct it, then send it.
          </motion.p>

          <motion.dl
            style={{ borderColor: "var(--color-card-border)" }}
            {...rise(0.15)}
            className="mt-9 grid grid-cols-2 overflow-hidden rounded-2xl border bg-card"
          >
            {stats.map((s, i) => (
              <div
                key={s.label}
                style={{ borderColor: "var(--color-card-border)" }}
                className={`p-5 sm:p-6 ${i % 2 === 1 ? "border-l" : ""} ${i > 1 ? "border-t" : ""}`}
              >
                <dd className="font-heading whitespace-nowrap text-[30px] font-bold leading-none tracking-tight text-fg min-[420px]:text-[36px] sm:text-[46px]">
                  {s.value}
                </dd>
                <dt className="mt-2.5 text-[13px] leading-snug text-fg/65">{s.label}</dt>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* RIGHT: the operating rhythm */}
        <div className="flex flex-col">
          <motion.div {...rise()} className="flex items-end justify-between gap-4">
            <div>
              <p className="font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-fg/55">
                What happens, and when
              </p>
              <p className="mt-1 text-[14px] text-fg/70">The same routine on every project.</p>
            </div>
            <span
              className="hidden shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-semibold sm:inline-flex"
              style={{ background: `${VIOLET}26`, color: "#5B4FD6", border: `1px solid ${VIOLET}55` }}
            >
              <Sparkles size={13} aria-hidden="true" /> First draft by AI
            </span>
          </motion.div>

          <ul
            className="mt-6 flex flex-1 flex-col overflow-hidden rounded-2xl"
            style={{ border: "1px solid var(--color-card-border)", background: "var(--color-surface-alt)" }}
          >
            {rhythm.map((r, i) => (
              <motion.li
                key={r.short}
                {...rise(0.05 * i)}
                className="flex flex-1 items-center gap-4 px-4 py-4 transition-colors duration-200 hover:bg-fg/[0.03] sm:px-5"
                style={i > 0 ? { borderTop: "1px solid var(--color-card-border)" } : undefined}
              >
                <span
                  className="flex w-[112px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-accent px-3 py-1.5 font-heading text-[12px] font-bold"
                  style={{ color: "var(--color-surface-alt)" }}
                >
                  <r.Icon size={14} strokeWidth={2} aria-hidden="true" />
                  {r.short}
                </span>
                <p className="min-w-0 flex-1 text-[14.5px] leading-snug text-fg/80">{r.what}</p>
                {r.agent && (
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                    style={{ background: `${VIOLET}26`, color: "#5B4FD6" }}
                    title="An agent goes first, then I check"
                  >
                    <Sparkles size={14} aria-label="An agent goes first, then I check" />
                  </span>
                )}
              </motion.li>
            ))}
          </ul>
          <p className="mt-3 flex items-center gap-2 text-[12.5px] text-fg/55">
            <Sparkles size={13} style={{ color: "#5B4FD6" }} aria-hidden="true" /> An agent goes first on these, then I check
          </p>
        </div>
      </div>

      {/* Toolkit footer */}
      <motion.div
        {...rise()}
        style={{ borderColor: "var(--color-card-border)" }}
        className="grid gap-5 border-t bg-card px-6 py-6 sm:px-10 md:grid-cols-2 lg:px-14"
      >
        <div>
          <p className="font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-fg/55">What I handle</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {skills.map((s) => (
              <li key={s} className="rounded-full border border-fg/20 px-3 py-1.5 text-[13px] text-fg/85">
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-fg/55">
            What I build with
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {aiTools.map((s) => (
              <li
                key={s}
                className="rounded-full px-3 py-1.5 text-[13px] text-fg/90"
                style={{ background: `${VIOLET}22`, border: `1px solid ${VIOLET}55` }}
              >
                {s}
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </section>
  );
}

export default function ValueSnapshot() {
  return (
    <div className="space-y-14 sm:space-y-16">
      <ValueBand />
      <ProgramLifecycle />
    </div>
  );
}
