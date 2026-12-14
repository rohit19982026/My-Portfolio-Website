// Case studies drawn from real delivery retrospectives and playbooks. Client
// names, company names, figures and internal tools stay out; a technology tag
// is fine. Each case is told in the first person, at program, portfolio or
// project level, and shows how I moved the work forward. Endings are only stated
// where a retrospective confirms them.

export type OwnerKind = "me" | "eng" | "client" | "lead";
export type CaseDiagramKind = "lanes" | "trade" | "fork" | "board";

export interface CaseStudy {
  id: string;
  number: string;
  tab: string;
  title: string;
  accent: string;
  tint: string;
  chips: string[];
  /** What the project was, in plain words. */
  opening: string;
  /** What made it hard or what was at stake. */
  challenge?: string;
  owners: { who: string; kind: OwnerKind; items: string[] }[];
  stepsLabel?: string;
  steps: string[];
  ending?: string;
  endingLabel?: string;
  keep?: string;
  diagram: CaseDiagramKind;
}

export const caseStudies: CaseStudy[] = [
  {
    id: "program-manager",
    number: "01",
    tab: "Program",
    title: "Finding the real need behind a migration request",
    accent: "#6d3fe0",
    tint: "#f3efff",
    chips: ["Program level", "Snowflake migration"],
    opening:
      "A client asked for their older reports to be moved onto a new cloud data platform. The contract said to convert the SQL. What they really needed was reports their teams could trust.",
    challenge:
      "The source data the client owned didn't arrive in time, and the problems showed up late in the plan. Fixing that data was out of scope. But hiding the gaps would have hurt the client more.",
    owners: [
      { who: "Me", kind: "me", items: ["Plan, status and risks", "Who owns what, in writing", "The extension conversation"] },
      { who: "Delivery team", kind: "eng", items: ["Converting each report", "Proof for every result"] },
      { who: "The client", kind: "client", items: ["Source data", "Testing and final sign-off"] },
    ],
    stepsLabel: "What I did",
    steps: [
      "I wrote down who owns what before work began. The client owns source data, testing and sign-off. We own conversion and evidence. When a gap appeared, it already had an owner.",
      "I showed our approach to the client's team early, and we tried it on a small set first. Every report then went through the same checks and came with proof of its result.",
      "When the source data fell short, I wrote the problems up in plain words and moved the status to at risk, with reasons. We kept converting and recorded every gap, so the work never stopped.",
      "I offered extra time on one condition: the client fixes the data by an agreed date. I said clearly that without it, I couldn't promise full checking.",
      "Every week I reported delivered, in testing, blocked and out of scope as separate counts. A big total never hid how deep the checks went.",
    ],
    ending:
      "The client agreed to the extension and gave our team their top score. Their product owner said hearing about blockers early mattered most. They kept the checking method for their next migration.",
    keep: "Tell the truth early.",
    diagram: "lanes",
  },
  {
    id: "portfolio-manager",
    number: "02",
    tab: "Portfolio",
    title: "Giving one client a single view across many workstreams",
    accent: "#2563eb",
    tint: "#e9f0ff",
    chips: ["Portfolio level", "Many workstreams, one client"],
    opening:
      "One client had several workstreams running with us at the same time. Each had its own team and its own weekly status report.",
    challenge:
      "Leaders needed one clear picture. But the workstreams were not alike, and one big report for everything would have blurred more than it showed.",
    owners: [
      { who: "Me", kind: "me", items: ["How status is reported across workstreams", "A weekly health and budget summary"] },
      { who: "Workstream leads", kind: "eng", items: ["Each workstream's own weekly report"] },
      { who: "Client sponsors", kind: "client", items: ["What they want to see, and how often"] },
    ],
    stepsLabel: "What I did",
    steps: [
      "When the new weekly report format came out, I reviewed it with our engagement lead. Then I asked a direct question: should we send one combined report and hold one leadership call?",
      "We talked through what each option would fix. The lead pointed out that one workstream didn't fit with the others. A joint leadership call also needs the client's sponsors to agree, and a set agenda.",
      "I suggested a split. Keep weekly reports at project level for the weekly meetings, and add one portfolio report for leaders on a slower rhythm.",
      "The portfolio view was built and sent every other week. We agreed to work towards a joint leadership call once the sponsors are aligned.",
      "For weekly health and budget, I built an agent that posts a summary to each project's channel. I check it before it goes out.",
    ],
    ending:
      "The portfolio view went out every other week, and it stays in place until the sponsors say they no longer need it. Account teams kept asking me to add their projects to the weekly health post, so they could check status and budget themselves.",
    endingLabel: "What it led to",
    keep: "One view, the right rhythm.",
    diagram: "board",
  },
  {
    id: "project-manager",
    number: "03",
    tab: "Project",
    title: "Making client-side waits visible before they sink the timeline",
    accent: "#d97a00",
    tint: "#fff4e2",
    chips: ["Project level", "Data migration and dbt"],
    opening:
      "A client was moving its data warehouse work from an older ETL tool to dbt. The project needed system access, new tools and new team members to be ready on the client's side.",
    challenge:
      "Early on, missing system access stopped the first milestone and put the whole timeline at risk. The new tool would also mean extra review cycles, and new team members could hit the same wait.",
    owners: [
      { who: "Me", kind: "me", items: ["Weekly status, risks and blockers", "Escalating early", "The parallel run and cutover plan"] },
      { who: "Delivery team", kind: "eng", items: ["Build, testing and documentation"] },
      { who: "The client", kind: "client", items: ["System access", "Review cycles", "Learning the new tool"] },
    ],
    stepsLabel: "What I did",
    steps: [
      "I logged the access problem as a blocker in the weekly status as soon as it appeared: what it stopped, who owned it, and what it put at risk.",
      "It sat in front of the client's project owner in that same report. Access was granted within a week, and the first milestone was completed.",
      "Then I logged the next risks before they happened. A new tool meant extra review cycles, so the client's team was upskilled with our support. New team members could face the same access wait, so the client wrote down their own onboarding steps.",
      "Every weekly report showed schedule, budget and scope status. Each blocker and risk was marked open or closed, so the client could watch them clear.",
      "Near the end, I planned the cutover around a parallel run and a financial reconciliation, so the client could trust the new numbers before going live.",
    ],
    ending:
      "The parallel run and reconciliation were completed, the documentation was finished, and the production cutover was done. Status stayed green, with a warranty period and a final knowledge-transfer session to follow.",
    endingLabel: "How it ended",
    keep: "Write the wait down.",
    diagram: "trade",
  },
];
