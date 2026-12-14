"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Bot,
  Brain,
  CalendarDays,
  Check,
  ChevronRight,
  CircleDollarSign,
  Columns3,
  Dices,
  LayoutDashboard,
  Mail,
  MessageSquare,
  NotebookPen,
  Plug,
  RefreshCw,
  Send,
  Sparkles,
  TriangleAlert,
  Wand2,
  Database,
} from "lucide-react";
import SectionHeading from "./ui/SectionHeading";

/* ------------------------------------------------------------------ *
 * Everything in this file is made up. Names are generic placeholders,
 * every number comes from a seeded random generator, and nothing is
 * read from any real client, project, tool or dashboard. The point is
 * to show the shape of the intelligence and the UI, not any data.
 * ------------------------------------------------------------------ */

type Health = "green" | "amber" | "red";
type Phase = "Discovery" | "Build" | "Test" | "Live";
type Program = "Atlas" | "Beacon" | "Cobalt";

type Project = {
  id: string;
  program: Program;
  name: string;
  phase: Phase;
  progress: number; // % of scope done
  burn: number; // % of budget used
  slipDays: number;
  owner: string;
  milestone: string;
  health: Health;
  plan: number[]; // cumulative % by week
  actual: number[]; // cumulative % by week (to "today")
};

type Risk = {
  id: string;
  projectId: string;
  title: string;
  severity: "High" | "Medium" | "Low";
  ageDays: number;
  owner: string;
  mitigation: string;
};

type Decision = { id: string; title: string; program: Program; daysLeft: number; owner: string };

const PROGRAMS: Program[] = ["Atlas", "Beacon", "Cobalt"];
const PHASES: Phase[] = ["Discovery", "Build", "Test", "Live"];
const OWNERS = ["AK", "BM", "CR", "DS", "EL", "FT", "GH", "JP"];
const WEEKS = 12;

const HEALTH_COLOR: Record<Health, string> = { green: "#34d399", amber: "#f59e0b", red: "#f87171" };
const HEALTH_LABEL: Record<Health, string> = { green: "On track", amber: "Watch", red: "At risk" };

const TEMPLATES: { program: Program; name: string }[] = [
  { program: "Atlas", name: "Data platform migration" },
  { program: "Atlas", name: "Reporting rebuild" },
  { program: "Atlas", name: "Access and governance" },
  { program: "Beacon", name: "Pipeline modernization" },
  { program: "Beacon", name: "Feature store" },
  { program: "Beacon", name: "Self-service analytics" },
  { program: "Cobalt", name: "Cost review" },
  { program: "Cobalt", name: "Customer 360" },
  { program: "Cobalt", name: "Quality monitoring" },
  { program: "Cobalt", name: "Training and adoption" },
];

const MILESTONES = ["Design sign-off", "First load complete", "UAT start", "Go-live review", "Handover pack", "Security review"];

const RISK_TEMPLATES = [
  {
    title: "Spend is running ahead of delivered scope",
    mitigation: "Re-baseline the remaining scope this week, and agree one item to defer before the next billing cycle.",
  },
  {
    title: "Milestone is slipping against the plan",
    mitigation: "Split the milestone in two. Ship the part that has no dependency first and tell the sponsor now, not at the next status call.",
  },
  {
    title: "Waiting on a stakeholder sign-off",
    mitigation: "Send a one-line ask with a deadline and the cost of waiting. Offer a 15-minute slot to close it live.",
  },
  {
    title: "Source access still not granted",
    mitigation: "Escalate to the access owner with the exact request. Use sample extracts to keep the team moving in the meantime.",
  },
  {
    title: "Key person capacity drops next sprint",
    mitigation: "Pair a second engineer on the critical path now so knowledge is shared before the dip.",
  },
];

const DECISION_TITLES = [
  "Approve scope swap for the next sprint",
  "Pick the cut-over window",
  "Confirm owner for the data quality rules",
  "Extend the end date or reduce scope",
  "Choose the reporting layer for phase two",
];

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generate(seed: number): { projects: Project[]; risks: Risk[]; decisions: Decision[] } {
  const r = rng(seed);
  const pick = <T,>(arr: T[]) => arr[Math.floor(r() * arr.length)];

  const projects: Project[] = TEMPLATES.map((t, i) => {
    const phaseIdx = Math.min(3, Math.floor(r() * 4.2));
    const phase = PHASES[phaseIdx];
    const base = [12, 38, 70, 92][phaseIdx];
    const progress = Math.round(Math.min(98, Math.max(4, base + (r() - 0.5) * 18)));
    const burn = Math.round(Math.min(115, Math.max(3, progress + (r() - 0.35) * 30)));
    const slipDays = r() < 0.45 ? Math.round(r() * 12) : 0;
    const variance = burn - progress;
    const health: Health = variance > 14 || slipDays > 8 ? "red" : variance > 6 || slipDays > 2 ? "amber" : "green";

    // cumulative curves: the plan is smooth, the actual follows the current burn
    const today = Math.round(4 + r() * 5); // week 4..9
    const plan = Array.from({ length: WEEKS + 1 }, (_, w) => Math.round(100 * (w / WEEKS) ** 1.15));
    const factor = burn / Math.max(1, plan[today]);
    const actual = Array.from({ length: today + 1 }, (_, w) => {
      const wobble = 1 + (r() - 0.5) * 0.12;
      return w === today ? burn : Math.round(Math.min(burn, plan[w] * factor * wobble));
    });

    return {
      id: `p${i}`,
      program: t.program,
      name: t.name,
      phase,
      progress,
      burn,
      slipDays,
      owner: pick(OWNERS),
      milestone: pick(MILESTONES),
      health,
      plan,
      actual,
    };
  });

  const risks: Risk[] = [];
  projects.forEach((p) => {
    if (p.health === "green" && r() > 0.25) return;
    const picks: number[] = [];
    if (p.burn - p.progress > 6) picks.push(0);
    if (p.slipDays > 2) picks.push(1);
    if (!picks.length || r() > 0.6) picks.push(2 + Math.floor(r() * 3));
    picks.slice(0, 2).forEach((ti, k) => {
      const t = RISK_TEMPLATES[ti];
      risks.push({
        id: `${p.id}-${k}`,
        projectId: p.id,
        title: t.title,
        severity: p.health === "red" ? (k === 0 ? "High" : "Medium") : p.health === "amber" ? "Medium" : "Low",
        ageDays: 1 + Math.floor(r() * 18),
        owner: pick(OWNERS),
        mitigation: t.mitigation,
      });
    });
  });
  const sevOrder = { High: 0, Medium: 1, Low: 2 } as const;
  risks.sort((a, b) => sevOrder[a.severity] - sevOrder[b.severity] || b.ageDays - a.ageDays);

  const decisions: Decision[] = DECISION_TITLES.slice(0, 4).map((title, i) => ({
    id: `d${i}`,
    title,
    program: PROGRAMS[Math.floor(r() * 3)],
    daysLeft: 1 + Math.floor(r() * 9),
    owner: pick(OWNERS),
  }));
  decisions.sort((a, b) => a.daysLeft - b.daysLeft);

  return { projects, risks, decisions };
}

/* ---------- small helpers that "read" the data like an analyst ---------- */

function claudesRead(p: Project): string {
  const gap = p.burn - p.progress;
  const bits: string[] = [];
  if (gap > 14) bits.push(`Budget used is ${gap} points ahead of scope delivered, which is the main concern.`);
  else if (gap > 6) bits.push(`Spend is slightly ahead of delivery (${gap} points). Worth a check before it grows.`);
  else bits.push("Spend and delivery are moving together.");
  if (p.slipDays > 8) bits.push(`The ${p.milestone.toLowerCase()} is about ${p.slipDays} days late and needs a recovery plan.`);
  else if (p.slipDays > 2) bits.push(`The ${p.milestone.toLowerCase()} has slipped ${p.slipDays} days. Still recoverable.`);
  else bits.push(`The ${p.milestone.toLowerCase()} is on schedule.`);
  bits.push(
    p.health === "red"
      ? "Suggested move: raise it in the next sponsor call with one clear ask."
      : p.health === "amber"
        ? "Suggested move: keep it on the watch list and re-check after the next refresh."
        : "Suggested move: no action needed this week.",
  );
  return bits.join(" ");
}

function forecast(p: Project): number {
  // very simple: if this pace continues, where does spend land at 100% scope?
  return Math.round((p.burn / Math.max(5, p.progress)) * 100);
}

function buildAnswer(kind: string, projects: Project[], risks: Risk[], decisions: Decision[]): string {
  const byId = new Map(projects.map((p) => [p.id, p]));
  if (kind === "attention") {
    const top = risks.slice(0, 3).map((r, i) => `${i + 1}. ${byId.get(r.projectId)?.name} (${byId.get(r.projectId)?.program}): ${r.title.toLowerCase()}. ${r.mitigation}`);
    const d = decisions[0];
    return `Here is what needs you today.\n\n${top.join("\n")}\n\nDecision due soonest: "${d.title}" in ${d.daysLeft} day${d.daysLeft === 1 ? "" : "s"}.`;
  }
  if (kind === "budget") {
    const over = projects.filter((p) => p.burn - p.progress > 6).sort((a, b) => b.burn - b.progress - (a.burn - a.progress));
    if (!over.length) return "Nothing is running meaningfully ahead of its scope right now. Spend and delivery are tracking together.";
    return `${over.length} project${over.length === 1 ? " is" : "s are"} spending faster than they deliver.\n\n${over
      .slice(0, 4)
      .map((p) => `• ${p.name} (${p.program}): ${p.burn}% of budget used for ${p.progress}% of scope. At this pace it lands near ${forecast(p)}% of budget.`)
      .join("\n")}\n\nI would start with the first one and re-baseline its remaining scope.`;
  }
  if (kind === "status") {
    return PROGRAMS.map((prog) => {
      const ps = projects.filter((p) => p.program === prog);
      const red = ps.filter((p) => p.health === "red");
      const amber = ps.filter((p) => p.health === "amber");
      const line = red.length
        ? `${red.length} item${red.length === 1 ? "" : "s"} need${red.length === 1 ? "s" : ""} attention (${red.map((p) => p.name.toLowerCase()).join(", ")}).`
        : amber.length
          ? `On track overall, with ${amber.length} item${amber.length === 1 ? "" : "s"} on watch.`
          : "On track across all workstreams.";
      const next = ps.filter((p) => p.phase !== "Live").slice(0, 1)[0];
      return `Program ${prog}: ${line}${next ? ` Next up: ${next.milestone.toLowerCase()} for ${next.name.toLowerCase()}.` : ""}`;
    }).join("\n\n");
  }
  // standup
  const red = projects.filter((p) => p.health === "red").length;
  const amber = projects.filter((p) => p.health === "amber").length;
  return `Standup brief\n\n• ${projects.length} projects in view: ${projects.length - red - amber} on track, ${amber} on watch, ${red} at risk.\n• Top risk: ${risks[0] ? `${byId.get(risks[0].projectId)?.name.toLowerCase()} (${risks[0].title.toLowerCase()})` : "none"}.\n• Decisions waiting: ${decisions.length}. The earliest is due in ${decisions[0].daysLeft} day${decisions[0].daysLeft === 1 ? "" : "s"}.\n• Ask for today: ${risks[0] ? risks[0].mitigation : "keep going."}`;
}

/* --------------------------- tiny UI parts ---------------------------- */

const CARD_BG = "var(--color-card)";
const CARD_BORDER = "var(--color-card-border)";

function Dot({ health }: { health: Health }) {
  return <span aria-hidden className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: HEALTH_COLOR[health], boxShadow: `0 0 8px ${HEALTH_COLOR[health]}` }} />;
}

function HealthPill({ health }: { health: Health }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-heading text-[10px] font-bold uppercase tracking-[0.08em]"
      style={{ background: `color-mix(in srgb, ${HEALTH_COLOR[health]} 16%, transparent)`, color: `color-mix(in srgb, ${HEALTH_COLOR[health]} var(--accent-text-mix), var(--color-fg))` }}
    >
      <Dot health={health} />
      {HEALTH_LABEL[health]}
    </span>
  );
}

function Bar({ value, color, label }: { value: number; color: string; label: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-fg/10" role="img" aria-label={`${label} ${value}%`}>
      <motion.div className="h-full rounded-full" style={{ background: color }} initial={false} animate={{ width: `${Math.min(100, value)}%` }} transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }} />
    </div>
  );
}

function Spark({ data, color }: { data: number[]; color: string }) {
  const w = 72;
  const h = 22;
  const max = Math.max(...data, 1);
  const pts = data.map((v, i) => `${(i / Math.max(1, data.length - 1)) * w},${h - (v / max) * (h - 3) - 1.5}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden className="shrink-0">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-9 rounded-full border px-3.5 font-heading text-[11px] font-bold uppercase tracking-[0.08em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        active ? "border-accent bg-accent text-white" : "border-fg/15 text-fg/70 hover:border-accent hover:text-accent"
      }`}
      style={active ? { color: "var(--color-surface)" } : undefined}
    >
      {children}
    </button>
  );
}

/* ------------------------------ pipeline ------------------------------ */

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

function Pipeline({ stage, running }: { stage: number; running: boolean }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="How the dashboard is produced">
      {PIPELINE.map((s, i) => {
        const on = running && stage === i;
        const done = running && stage > i;
        return (
          <li
            key={s.key}
            className="relative rounded-2xl p-4 transition-all duration-300"
            style={{
              background: CARD_BG,
              border: `1px solid ${on ? "var(--color-accent)" : CARD_BORDER}`,
              boxShadow: on ? "0 0 0 3px color-mix(in srgb, var(--color-accent) 18%, transparent)" : "none",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <s.Icon size={18} />
              </span>
              <span className="font-heading text-[10px] font-bold uppercase tracking-[0.14em] text-fg/40">
                {done ? "Done" : on ? "Running" : `Step ${i + 1}`}
              </span>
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
            {i < PIPELINE.length - 1 && (
              <ChevronRight aria-hidden size={18} className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 text-fg/30 lg:block" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* -------------------------------- tabs -------------------------------- */

type Tab = "overview" | "board" | "risks" | "burn" | "ask";
const TABS: { key: Tab; label: string; Icon: typeof Activity }[] = [
  { key: "overview", label: "Overview", Icon: LayoutDashboard },
  { key: "board", label: "Board", Icon: Columns3 },
  { key: "risks", label: "Risks", Icon: TriangleAlert },
  { key: "burn", label: "Burn", Icon: CircleDollarSign },
  { key: "ask", label: "Ask Claude", Icon: Sparkles },
];

function OverviewTab({ projects, selected, onSelect }: { projects: Project[]; selected: string; onSelect: (id: string) => void }) {
  const total = projects.length || 1;
  const red = projects.filter((p) => p.health === "red").length;
  const amber = projects.filter((p) => p.health === "amber").length;
  const green = projects.length - red - amber;
  const avgGap = Math.round(projects.reduce((s, p) => s + (p.burn - p.progress), 0) / total);
  const tiles = [
    { label: "Projects in view", value: String(projects.length), color: "var(--color-accent)" },
    { label: "On track", value: `${Math.round((green / total) * 100)}%`, color: HEALTH_COLOR.green },
    { label: "At risk", value: String(red), color: HEALTH_COLOR.red },
    { label: "Avg spend vs scope", value: `${avgGap > 0 ? "+" : ""}${avgGap} pts`, color: avgGap > 6 ? HEALTH_COLOR.amber : HEALTH_COLOR.green },
  ];
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-xl p-4" style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}>
            <p className="font-heading text-[26px] font-bold leading-none" style={{ color: t.color }}>{t.value}</p>
            <p className="mt-2 text-[12px] text-fg/55">{t.label}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 overflow-hidden rounded-xl" style={{ border: `1px solid ${CARD_BORDER}` }}>
        {projects.length === 0 && <p className="p-6 text-[14px] text-fg/60">No projects match these filters.</p>}
        {projects.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelect(p.id)}
            aria-pressed={selected === p.id}
            className={`grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-3 text-left transition-colors hover:bg-fg/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_80px_auto] ${i > 0 ? "border-t border-fg/10" : ""} ${selected === p.id ? "bg-accent/10" : ""}`}
          >
            <span className="min-w-0">
              <span className="flex items-center gap-2">
                <Dot health={p.health} />
                <span className="truncate font-heading text-[14px] font-bold text-fg">{p.name}</span>
              </span>
              <span className="mt-0.5 block pl-[18px] text-[11.5px] text-fg/50">Program {p.program} · {p.phase}</span>
            </span>
            <span className="hidden md:block">
              <span className="mb-1 block text-[10.5px] uppercase tracking-wider text-fg/45">Scope {p.progress}%</span>
              <Bar value={p.progress} color="var(--color-accent)" label="Scope done" />
            </span>
            <span className="hidden md:block">
              <span className="mb-1 block text-[10.5px] uppercase tracking-wider text-fg/45">Budget {p.burn}%</span>
              <Bar value={p.burn} color={HEALTH_COLOR[p.burn - p.progress > 14 ? "red" : p.burn - p.progress > 6 ? "amber" : "green"]} label="Budget used" />
            </span>
            <span className="hidden md:block"><Spark data={p.actual} color={HEALTH_COLOR[p.health]} /></span>
            <HealthPill health={p.health} />
          </button>
        ))}
      </div>
    </div>
  );
}

function BoardTab({ projects, selected, onSelect }: { projects: Project[]; selected: string; onSelect: (id: string) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {PHASES.map((phase) => {
        const items = projects.filter((p) => p.phase === phase);
        return (
          <div key={phase} className="rounded-xl p-3" style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}>
            <p className="mb-3 flex items-center justify-between font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-fg/60">
              {phase}
              <span className="rounded-full bg-fg/10 px-2 py-0.5 text-[10.5px] text-fg/70">{items.length}</span>
            </p>
            <div className="flex flex-col gap-2">
              {items.length === 0 && <p className="px-1 py-3 text-[12px] text-fg/40">Nothing here</p>}
              {items.map((p) => (
                <motion.button
                  layout
                  key={p.id}
                  type="button"
                  onClick={() => onSelect(p.id)}
                  aria-pressed={selected === p.id}
                  className="rounded-lg p-3 text-left transition-shadow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  style={{
                    background: "var(--color-surface-alt)",
                    border: `1px solid ${selected === p.id ? "var(--color-accent)" : CARD_BORDER}`,
                    borderLeft: `3px solid ${HEALTH_COLOR[p.health]}`,
                  }}
                >
                  <span className="block font-heading text-[13px] font-bold leading-snug text-fg">{p.name}</span>
                  <span className="mt-1 block text-[11px] text-fg/50">Program {p.program} · {p.owner}</span>
                  <span className="mt-2 block"><Bar value={p.progress} color={HEALTH_COLOR[p.health]} label="Scope done" /></span>
                  <span className="mt-2 flex items-center justify-between text-[11px] text-fg/55">
                    <span>Next: {p.milestone.toLowerCase()}</span>
                    {p.slipDays > 0 && <span style={{ color: HEALTH_COLOR[p.slipDays > 8 ? "red" : "amber"] }}>+{p.slipDays}d</span>}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function RisksTab({ risks, decisions, projects }: { risks: Risk[]; decisions: Decision[]; projects: Project[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [queued, setQueued] = useState<Record<string, boolean>>({});
  const byId = new Map(projects.map((p) => [p.id, p]));
  const sevColor = { High: HEALTH_COLOR.red, Medium: HEALTH_COLOR.amber, Low: HEALTH_COLOR.green } as const;
  const visible = risks.filter((r) => byId.has(r.projectId));
  return (
    <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
      <div className="overflow-hidden rounded-xl" style={{ border: `1px solid ${CARD_BORDER}` }}>
        <p className="px-4 py-3 font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-fg/60" style={{ background: CARD_BG }}>
          Risks, ranked by Claude
        </p>
        {visible.length === 0 && <p className="p-4 text-[14px] text-fg/60">No open risks for these filters.</p>}
        {visible.map((r) => {
          const p = byId.get(r.projectId)!;
          const isOpen = open === r.id;
          return (
            <div key={r.id} className="border-t border-fg/10">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : r.id)}
                aria-expanded={isOpen}
                className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-fg/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
              >
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: sevColor[r.severity] }} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-semibold text-fg">{r.title}</span>
                  <span className="mt-0.5 block text-[12px] text-fg/55">
                    {p.name} · Program {p.program} · {r.severity} · open {r.ageDays}d · owner {r.owner}
                  </span>
                </span>
                <ChevronRight size={16} className={`mt-1 shrink-0 text-fg/40 transition-transform ${isOpen ? "rotate-90" : ""}`} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                    <div className="mx-4 mb-4 rounded-lg p-3" style={{ background: "color-mix(in srgb, var(--color-accent) 8%, transparent)" }}>
                      <p className="flex items-center gap-1.5 font-heading text-[10.5px] font-bold uppercase tracking-[0.12em] text-accent">
                        <Sparkles size={12} /> Claude suggests
                      </p>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-fg/75">{r.mitigation}</p>
                      <button
                        type="button"
                        onClick={() => setQueued((q) => ({ ...q, [r.id]: !q[r.id] }))}
                        className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-accent px-3.5 font-heading text-[11px] font-bold uppercase tracking-[0.08em] text-accent hover:bg-accent hover:text-[var(--color-surface)]"
                      >
                        {queued[r.id] ? <><Check size={13} /> Added to actions</> : "Add to my actions"}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl p-4" style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}>
        <p className="font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-fg/60">Decisions waiting</p>
        <ul className="mt-3 flex flex-col gap-3">
          {decisions.map((d) => (
            <li key={d.id} className="flex items-start justify-between gap-3">
              <span>
                <span className="block text-[13.5px] font-semibold leading-snug text-fg">{d.title}</span>
                <span className="mt-0.5 block text-[11.5px] text-fg/50">Program {d.program} · owner {d.owner}</span>
              </span>
              <span
                className="shrink-0 rounded-full px-2.5 py-1 font-heading text-[10.5px] font-bold uppercase tracking-wider"
                style={{ background: `color-mix(in srgb, ${d.daysLeft <= 2 ? HEALTH_COLOR.red : HEALTH_COLOR.amber} 16%, transparent)`, color: `color-mix(in srgb, ${d.daysLeft <= 2 ? HEALTH_COLOR.red : HEALTH_COLOR.amber} var(--accent-text-mix), var(--color-fg))` }}
              >
                {d.daysLeft}d left
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function BurnTab({ projects, selected, onSelect }: { projects: Project[]; selected: string; onSelect: (id: string) => void }) {
  const p = projects.find((x) => x.id === selected) ?? projects[0];
  if (!p) return <p className="text-[14px] text-fg/60">No projects match these filters.</p>;
  const W = 560;
  const H = 220;
  const padL = 34;
  const padB = 24;
  const max = Math.max(110, ...p.plan, ...p.actual, forecast(p) > 200 ? 200 : forecast(p));
  const x = (w: number) => padL + (w / WEEKS) * (W - padL - 10);
  const y = (v: number) => H - padB - (v / max) * (H - padB - 10);
  const today = p.actual.length - 1;
  const eac = Math.min(forecast(p), 200);
  const planPts = p.plan.map((v, w) => `${x(w)},${y(v)}`).join(" ");
  const actPts = p.actual.map((v, w) => `${x(w)},${y(v)}`).join(" ");
  const fcPts = `${x(today)},${y(p.actual[today])} ${x(WEEKS)},${y(eac)}`;
  const over = eac > 100;
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        {projects.map((q) => (
          <Chip key={q.id} active={q.id === p.id} onClick={() => onSelect(q.id)}>{q.name}</Chip>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-xl p-3 sm:p-4" style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Budget burn for ${p.name}: plan, actual and forecast`}>
            {[0, 25, 50, 75, 100].map((g) => (
              <g key={g}>
                <line x1={padL} x2={W - 10} y1={y(g)} y2={y(g)} stroke="currentColor" strokeOpacity={g === 100 ? 0.3 : 0.1} strokeDasharray={g === 100 ? "4 4" : undefined} className="text-fg" />
                <text x={padL - 6} y={y(g) + 3.5} textAnchor="end" fontSize="9.5" fill="currentColor" fillOpacity={0.5} className="text-fg">{g}%</text>
              </g>
            ))}
            {[0, 3, 6, 9, 12].map((w) => (
              <text key={w} x={x(w)} y={H - 6} textAnchor="middle" fontSize="9.5" fill="currentColor" fillOpacity={0.5} className="text-fg">W{w}</text>
            ))}
            <polyline points={planPts} fill="none" stroke="currentColor" strokeOpacity={0.45} strokeWidth="2" strokeDasharray="5 4" className="text-fg" />
            <polyline points={fcPts} fill="none" stroke={over ? HEALTH_COLOR.red : HEALTH_COLOR.green} strokeWidth="2" strokeDasharray="2 5" strokeLinecap="round" />
            <motion.polyline key={p.id + actPts} points={actPts} fill="none" stroke="var(--color-accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: "easeOut" }} />
            <circle cx={x(today)} cy={y(p.actual[today])} r="4.5" fill="var(--color-accent)" />
          </svg>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[11.5px] text-fg/60">
            <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-5 bg-accent" />Actual</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-5 border-t-2 border-dashed border-fg/45" />Plan</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-5 border-t-2 border-dotted" style={{ borderColor: over ? HEALTH_COLOR.red : HEALTH_COLOR.green }} />Forecast</span>
          </div>
        </div>
        <div className="rounded-xl p-4" style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}>
          <p className="font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-fg/60">Forecast at completion</p>
          <p className="mt-2 font-heading text-[40px] font-bold leading-none" style={{ color: over ? HEALTH_COLOR.red : HEALTH_COLOR.green }}>{eac}%</p>
          <p className="mt-1 text-[12px] text-fg/55">of budget, if the current pace holds</p>
          <p className="mt-4 text-[13px] leading-relaxed text-fg/75">
            {over
              ? `At this pace the work finishes about ${eac - 100} points over budget. Options: cut scope, add a change request, or slow the burn.`
              : "The forecast lands inside budget. Keep the current pace and re-check at the next refresh."}
          </p>
        </div>
      </div>
    </div>
  );
}

const PROMPTS = [
  { key: "attention", label: "What needs my attention today?" },
  { key: "budget", label: "Where are we over budget?" },
  { key: "status", label: "Draft this week's status" },
  { key: "standup", label: "Prep my standup" },
] as const;

function AskTab({ projects, risks, decisions }: { projects: Project[]; risks: Risk[]; decisions: Decision[] }) {
  const [ans, setAns] = useState<{ q: string; text: string; n: number } | null>(null);
  const text = ans?.text;
  useEffect(() => {
    if (!text) return;
    const t = setInterval(() => {
      setAns((a) => (a && a.n < a.text.length ? { ...a, n: Math.min(a.text.length, a.n + 3) } : a));
    }, 16);
    return () => clearInterval(t);
  }, [text]);
  const done = ans ? ans.n >= ans.text.length : false;
  return (
    <div className="rounded-xl p-4 sm:p-5" style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}>
      <p className="text-[13px] text-fg/65">
        Pick a question. The answer is written from the sample data currently on screen, so it changes when you filter or refresh.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {PROMPTS.map((q) => (
          <Chip key={q.key} active={ans?.q === q.label} onClick={() => setAns({ q: q.label, text: buildAnswer(q.key, projects, risks, decisions), n: 0 })}>
            {q.label}
          </Chip>
        ))}
      </div>
      <div className="mt-4 min-h-[190px] rounded-lg p-4" style={{ background: "var(--color-surface-alt)", border: `1px solid ${CARD_BORDER}` }} aria-live="polite">
        {!ans && (
          <p className="flex items-center gap-2 text-[13px] text-fg/45"><Sparkles size={14} /> Nothing asked yet.</p>
        )}
        {ans && (
          <>
            <p className="font-heading text-[12px] font-bold text-accent">You: {ans.q}</p>
            <p className="mt-3 whitespace-pre-wrap text-[13.5px] leading-relaxed text-fg/80">
              {ans.text.slice(0, ans.n)}
              {!done && <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-accent" aria-hidden />}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ container ----------------------------- */

const SEED0 = 20260;

export default function PMIntelligenceDemo() {
  const [seed, setSeed] = useState(SEED0);
  const [tab, setTab] = useState<Tab>("overview");
  const [program, setProgram] = useState<Program | "All">("All");
  const [atRiskOnly, setAtRiskOnly] = useState(false);
  const [selected, setSelected] = useState<string>("p0");
  const [stage, setStage] = useState(-1);
  const [refreshes, setRefreshes] = useState(0);
  const running = stage >= 0;

  const data = useMemo(() => generate(seed), [seed]);

  const projects = useMemo(
    () => data.projects.filter((p) => (program === "All" || p.program === program) && (!atRiskOnly || p.health !== "green")),
    [data, program, atRiskOnly],
  );
  const risks = useMemo(() => data.risks.filter((r) => projects.some((p) => p.id === r.projectId)), [data, projects]);
  const decisions = useMemo(() => data.decisions.filter((d) => program === "All" || d.program === program), [data, program]);
  const current = projects.find((p) => p.id === selected) ?? projects[0];

  useEffect(() => {
    if (stage < 0) return;
    if (stage >= PIPELINE.length) {
      const t = setTimeout(() => setStage(-1), 350);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      if (stage === 2) {
        setSeed(Math.floor(Math.random() * 1_000_000) + 1);
        setRefreshes((n) => n + 1);
      }
      setStage((s) => s + 1);
    }, 650);
    return () => clearTimeout(t);
  }, [stage]);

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
          This is the kind of dashboard I build for myself as a PM. Claude connects to the places work happens, applies
          reusable skills, and produces one page I can filter, question and act on. Try it below.
        </p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-fg/15 px-3.5 py-1.5 text-[12px] text-fg/65">
          <Dices size={14} className="text-accent" />
          Sample data only. Every name and number here is randomly generated.
        </p>

        <div className="mt-10">
          <Pipeline stage={stage} running={running} />
        </div>

        <div className="mt-6 overflow-hidden rounded-3xl" style={{ background: "var(--color-surface-alt)", border: `1px solid ${CARD_BORDER}` }}>
          {/* toolbar */}
          <div className="flex flex-wrap items-center gap-3 border-b border-fg/10 px-4 py-3 sm:px-5">
            <div role="tablist" aria-label="Dashboard views" className="flex flex-wrap gap-1.5">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  role="tab"
                  type="button"
                  aria-selected={tab === t.key}
                  onClick={() => setTab(t.key)}
                  className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 font-heading text-[12px] font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    tab === t.key ? "bg-accent" : "text-fg/65 hover:bg-fg/[0.06] hover:text-fg"
                  }`}
                  style={tab === t.key ? { color: "var(--color-surface)" } : undefined}
                >
                  <t.Icon size={14} />
                  {t.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => !running && setStage(0)}
              disabled={running}
              className="ml-auto inline-flex min-h-10 items-center gap-2 rounded-full border border-accent px-4 font-heading text-[12px] font-bold text-accent transition-colors hover:bg-accent hover:text-[var(--color-surface)] disabled:opacity-60"
            >
              <RefreshCw size={14} className={running ? "animate-spin" : ""} />
              {running ? "Refreshing…" : "Refresh with new data"}
            </button>
          </div>

          {/* filters */}
          <div className="flex flex-wrap items-center gap-2 border-b border-fg/10 px-4 py-3 sm:px-5">
            <span className="mr-1 font-heading text-[10.5px] font-bold uppercase tracking-[0.14em] text-fg/45">Filter</span>
            {(["All", ...PROGRAMS] as const).map((pr) => (
              <Chip key={pr} active={program === pr} onClick={() => setProgram(pr)}>
                {pr === "All" ? "All programs" : `Program ${pr}`}
              </Chip>
            ))}
            <Chip active={atRiskOnly} onClick={() => setAtRiskOnly((v) => !v)}>Needs attention only</Chip>
            <span className="ml-auto text-[11.5px] text-fg/45">Data set #{refreshes + 1}</span>
          </div>

          <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[1fr_300px]">
            <div className="min-w-0">
              <AnimatePresence mode="wait">
                <motion.div key={tab + seed} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }} role="tabpanel">
                  {tab === "overview" && <OverviewTab projects={projects} selected={current?.id ?? ""} onSelect={setSelected} />}
                  {tab === "board" && <BoardTab projects={projects} selected={current?.id ?? ""} onSelect={setSelected} />}
                  {tab === "risks" && <RisksTab risks={risks} decisions={decisions} projects={projects} />}
                  {tab === "burn" && <BurnTab projects={projects} selected={current?.id ?? ""} onSelect={setSelected} />}
                  {tab === "ask" && <AskTab projects={projects} risks={risks} decisions={decisions} />}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Claude's read of the selected project */}
            <aside className="h-fit rounded-xl p-4 lg:sticky lg:top-24" style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }} aria-label="Claude's read of the selected project">
              <p className="flex items-center gap-1.5 font-heading text-[10.5px] font-bold uppercase tracking-[0.14em] text-accent">
                <Sparkles size={12} /> Claude&apos;s read
              </p>
              {current ? (
                <>
                  <p className="mt-3 font-heading text-[16px] font-bold leading-snug text-fg">{current.name}</p>
                  <p className="mt-0.5 text-[12px] text-fg/50">Program {current.program} · {current.phase} · owner {current.owner}</p>
                  <div className="mt-3"><HealthPill health={current.health} /></div>
                  <p className="mt-3 text-[13px] leading-relaxed text-fg/75">{claudesRead(current)}</p>
                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-fg/10 pt-3 text-[12px]">
                    <div><dt className="text-fg/45">Scope done</dt><dd className="font-heading text-[16px] font-bold text-fg">{current.progress}%</dd></div>
                    <div><dt className="text-fg/45">Budget used</dt><dd className="font-heading text-[16px] font-bold text-fg">{current.burn}%</dd></div>
                  </dl>
                </>
              ) : (
                <p className="mt-3 text-[13px] text-fg/55">Select a project to see Claude&apos;s read.</p>
              )}
            </aside>
          </div>
        </div>

        <p className="mt-4 text-[12px] leading-relaxed text-fg/45">
          In real use the same layout is fed by live sources, and every claim links back to where it came from. Here the
          sources are replaced by a random generator, so nothing on this page describes a real client or project.
        </p>
      </div>
    </section>
  );
}
