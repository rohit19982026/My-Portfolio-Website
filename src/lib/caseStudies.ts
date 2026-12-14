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
    title: "Giving one client a single view across many projects",
    accent: "#2563eb",
    tint: "#e9f0ff",
    chips: ["Portfolio level", "Many projects, one client"],
    opening:
      "One client had many projects running with us at the same time. Each had its own team, its own plan and its own status report.",
    challenge:
      "Their leaders kept asking the same two questions: where do things stand, and where is the money going. Each project answered a little differently, so the answers didn't add up.",
    owners: [
      { who: "Me", kind: "me", items: ["One communication plan", "Status and spend across projects", "Leadership meetings with the client"] },
      { who: "Project managers and leads", kind: "eng", items: ["Plan and delivery for their own project"] },
      { who: "Client sponsors", kind: "client", items: ["Setting priorities across projects"] },
    ],
    stepsLabel: "What I did",
    steps: [
      "I listed every project, who leads it, and how each one reports status and spend. Side by side, the differences were easy to see.",
      "I agreed one communication plan with the account team and the project managers: what gets reported, how often, and who sees it.",
      "I moved every project to the same status and budget format, and read them together before anything went to the client. Agents I built draft the reports, and I check each one before it goes out.",
      "I tracked what depends on what across projects, and raised it before one project's delay became another's.",
      "I ran the leadership meeting with the client's sponsors. Progress, risks and spend for every project came up in one conversation.",
    ],
    ending: "Clients responded well to the clearer, steadier updates.",
    endingLabel: "What it led to",
    keep: "One account, one story.",
    diagram: "board",
  },
  {
    id: "project-manager",
    number: "03",
    tab: "Project",
    title: "Making client-side waits visible before they sink the timeline",
    accent: "#d97a00",
    tint: "#fff4e2",
    chips: ["Project level", "Snowflake and dbt"],
    opening:
      "A short project had to put a first dashboard into production and hand a new data model to the client's own developer. Both needed access, roles and approvals from the client's side.",
    challenge:
      "Each wait was small on its own: tool access, database roles, a change request for production. Together they ate the time the team needed to build and test.",
    owners: [
      { who: "Me", kind: "me", items: ["Daily stand-ups and weekly status", "A record of every wait", "Escalating early"] },
      { who: "Delivery team", kind: "eng", items: ["Building and testing"] },
      { who: "The client", kind: "client", items: ["Access, roles and change approvals"] },
    ],
    stepsLabel: "What I did",
    steps: [
      "I logged each wait as it happened: what it was, who owned it, and how many days it had been open. Facts only, no blame.",
      "I put the waits in the weekly status report next to the delivery plan, so the client's leaders could see what the delay cost in build and test time.",
      "I called out open dependencies at daily stand-ups, like the production change number and the right test data, so both teams heard them at the same time.",
      "When a plan changed late, such as switching the data model, I wrote down what the rework cost and why.",
      "I closed with a blameless retrospective that paired every wait with a better practice, so the next project doesn't pay the same cost.",
    ],
    ending:
      "I'd get access and environment readiness signed off before kickoff, raise the production change request in week one, agree who owns test data, and plan around the client's month-end and freeze dates.",
    endingLabel: "What I'd do from day one",
    keep: "Write the wait down.",
    diagram: "trade",
  },
];
