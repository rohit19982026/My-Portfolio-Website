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
} from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;
const VIOLET = "#8B7FF0";

// The five phases every program moves through, and what I own in each.
// Kept short on purpose: three actions and one result per phase.
const phases = [
  {
    name: "Pre-close",
    when: "Before the deal closes",
    Icon: Handshake,
    does: ["Read the SOW end to end", "Confirm scope, billing and team", "Meet sales and delivery leads"],
    result: "A clear start",
    ai: false,
  },
  {
    name: "Set up",
    when: "Right after signing",
    Icon: ClipboardCheck,
    does: ["Set budget, dates and rates", "Line up the team and access", "Open channels, files and a board"],
    result: "Ready to kick off",
    ai: true,
  },
  {
    name: "Plan & kick off",
    when: "Start of delivery",
    Icon: Flag,
    does: ["Run the internal kickoff, then the client's", "Agree meetings and escalation path", "Start the risk log"],
    result: "Everyone aligned",
    ai: true,
  },
  {
    name: "Execute",
    when: "The bulk of the program",
    Icon: Activity,
    does: ["Report status and health weekly", "Track budget, burn and risks", "Manage every scope change"],
    result: "Always visible",
    ai: true,
  },
  {
    name: "Close",
    when: "Final weeks",
    Icon: PackageCheck,
    does: ["Get client acceptance", "Hand over and run a retrospective", "Wrap up billing and access"],
    result: "A clean handover",
    ai: false,
  },
] as const;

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
          The program lifecycle
        </p>
        <h2
          id="lifecycle-heading"
          className="mt-2 font-heading text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-fg sm:text-[38px]"
        >
          Where I step in, from signed deal to clean handover.
        </h2>
        <p className="mt-3 text-[15.5px] leading-relaxed text-fg/65">
          Five phases. In each one I own a clear set of results.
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
                    <Sparkles size={12} aria-hidden="true" /> Agent-assisted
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
    </section>
  );
}
