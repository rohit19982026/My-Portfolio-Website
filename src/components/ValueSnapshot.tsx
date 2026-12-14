"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";

const VIOLET = "#8B7FF0";

// Every figure is one stated on the resume. Nothing is rounded up.
const stats = [
  { value: "4–5", label: "enterprise programs owned at once" },
  { value: "12–15", label: "engineers on each program" },
  { value: "6 yrs", label: "delivering IT programs" },
  { value: "4–8 hrs", label: "of PMO work automated every week" },
] as const;

// The control loop I run on every program. Each stage names what the
// sponsor gets out of it, not the task itself.
const stages = [
  {
    title: "Mobilize",
    detail: "Signed SOW to a running program: scope, team, plan and kickoff in place.",
    gets: "A plan every party signs off on",
  },
  {
    title: "Govern delivery",
    detail: "US client leads and India engineering work from one plan, with risks and dependencies owned.",
    gets: "One accountable owner across time zones",
  },
  {
    title: "Control the money",
    detail: "Monthly invoicing and burn tracking, checked on a schedule, not after the fact.",
    gets: "Budget variance caught early",
  },
  {
    title: "Report upward",
    detail: "Status written from live project data by agents I built with Claude and Glean.",
    gets: "Updates leaders can trust and act on",
  },
  {
    title: "Brief and escalate",
    detail: "Notifications and briefs go out on time, with decisions framed for the sponsor.",
    gets: "Decisions made, not buried in a thread",
  },
] as const;

const skills = [
  "Stakeholder management",
  "Executive communication",
  "Cross-team coordination",
  "Risk & budget control",
] as const;
const aiTools = ["Claude & Claude Code", "Glean agents", "n8n", "MCP", "Jira REST API"] as const;

const EASE = [0.16, 1, 0.3, 1] as const;

export default function ValueSnapshot() {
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
      className="relative isolate overflow-hidden rounded-[28px] bg-ink text-white ring-1 ring-white/10"
    >
      {/* Soft depth: one lime glow, one violet glow, a faint grid */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div
          className="absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #d7ff3f, transparent 65%)" }}
        />
        <div
          className="absolute -bottom-40 -right-20 h-[460px] w-[460px] rounded-full opacity-30 blur-3xl"
          style={{ background: `radial-gradient(circle, ${VIOLET}, transparent 65%)` }}
        />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(ellipse at 30% 20%, #000, transparent 75%)",
            WebkitMaskImage: "radial-gradient(ellipse at 30% 20%, #000, transparent 75%)",
          }}
        />
      </div>

      <div className="grid gap-12 p-6 sm:p-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:p-14">
        {/* LEFT: the pitch and the scoreboard */}
        <div>
          <motion.p
            {...rise()}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-lime"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-lime" aria-hidden="true" />
            How I deliver
          </motion.p>

          <motion.h2
            id="value-heading"
            {...rise(0.05)}
            className="mt-5 font-heading text-[32px] font-bold leading-[1.08] tracking-[-0.02em] sm:text-[44px]"
          >
            Senior ownership of enterprise data and AI programs,{" "}
            <span className="text-lime">with an AI-run PMO behind it.</span>
          </motion.h2>

          <motion.p {...rise(0.1)} className="mt-5 max-w-[520px] text-[16px] leading-[1.65] text-white/70">
            I&apos;m accountable for scope, budget and stakeholders on four or five programs at a time. The agents I
            built handle the reporting, so leaders get a clear answer instead of a status chase.
          </motion.p>

          <motion.dl
            {...rise(0.15)}
            className="mt-9 grid grid-cols-2 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm"
          >
            {stats.map((s, i) => (
              <div
                key={s.label}
                className={`p-5 sm:p-6 ${i % 2 === 1 ? "border-l border-white/10" : ""} ${
                  i > 1 ? "border-t border-white/10" : ""
                }`}
              >
                <dd className="font-heading whitespace-nowrap text-[30px] font-bold leading-none tracking-tight text-lime min-[420px]:text-[36px] sm:text-[46px]">
                  {s.value}
                </dd>
                <dt className="mt-2.5 text-[13px] leading-snug text-white/65">{s.label}</dt>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* RIGHT: the program control loop */}
        <div>
          <motion.div {...rise()} className="flex items-end justify-between gap-4">
            <div>
              <p className="font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-white/55">
                The control loop on every program
              </p>
              <p className="mt-1 text-[14px] text-white/70">What each stage gives the sponsor.</p>
            </div>
            <span
              className="hidden shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-semibold sm:inline-flex"
              style={{ background: `${VIOLET}26`, color: "#CFC9FF", border: `1px solid ${VIOLET}55` }}
            >
              <Sparkles size={13} aria-hidden="true" /> AI-assisted from stage 3
            </span>
          </motion.div>

          <ol className="relative mt-7">
            {/* spine */}
            <span
              aria-hidden="true"
              className="absolute bottom-6 left-[19px] top-6 w-px bg-gradient-to-b from-lime/70 via-white/20 to-transparent"
            />
            {stages.map((st, i) => (
              <motion.li
                key={st.title}
                {...rise(0.05 * i)}
                className="group relative flex gap-5 rounded-2xl py-4 pr-3 transition-colors duration-200 hover:bg-white/[0.04] sm:pr-4"
              >
                <span
                  className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-ink font-heading text-[14px] font-bold text-white transition-colors duration-200 group-hover:border-lime group-hover:bg-lime group-hover:text-ink"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="font-heading text-[18px] font-bold leading-tight">{st.title}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-white/65">{st.detail}</p>
                  <p className="mt-2.5 inline-flex items-center gap-2 rounded-full bg-lime/10 px-3 py-1 text-[12.5px] font-semibold text-lime ring-1 ring-lime/25">
                    <span aria-hidden="true">→</span>
                    {st.gets}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>

      {/* Toolkit footer */}
      <motion.div
        {...rise()}
        className="grid gap-5 border-t border-white/10 bg-white/[0.03] px-6 py-6 sm:px-10 md:grid-cols-2 lg:px-14"
      >
        <div>
          <p className="font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-white/55">Leadership</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {skills.map((s) => (
              <li key={s} className="rounded-full border border-white/15 px-3 py-1.5 text-[13px] text-white/85">
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-white/55">
            AI and automation
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {aiTools.map((s) => (
              <li
                key={s}
                className="rounded-full px-3 py-1.5 text-[13px] text-[#E4E0FF]"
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
